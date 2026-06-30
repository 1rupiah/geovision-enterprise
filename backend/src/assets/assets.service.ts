import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { AssetStatus } from '@prisma/client';

export interface CreateAssetDto {
  name: string;
  code: string;
  description?: string;
  type: string;
  status?: AssetStatus;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  installDate?: Date;
  longitude?: number;
  latitude?: number;
  altitude?: number;
  elevation?: number;
  depth?: number;
  owner?: string;
  operator?: string;
  tags?: string[];
  attributes?: Record<string, unknown>;
  projectId?: string;
}

export interface UpdateAssetDto extends Partial<CreateAssetDto> {}

@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, createAssetDto: CreateAssetDto) {
    return this.prisma.asset.create({
      data: { ...createAssetDto, organizationId, attributes: (createAssetDto.attributes || {}) as any } as any,
    });
  }

  async findAll(
    organizationId: string,
    paginationDto: PaginationDto,
    filters?: { type?: string; status?: AssetStatus; projectId?: string },
  ) {
    const { skip, take } = getPaginationParams(paginationDto);
    const search = paginationDto.search;

    const where = {
      organizationId,
      deletedAt: null,
      ...(filters?.type && { type: filters.type }),
      ...(filters?.status && { status: filters.status }),
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { code: { contains: search, mode: 'insensitive' as const } },
          { type: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.asset.findMany({
        where,
        skip,
        take,
        include: {
          project: { select: { id: true, name: true, code: true } },
          _count: { select: { inspections: true, photos: true, maintenanceLogs: true } },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.asset.count({ where }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const asset = await this.prisma.asset.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        project: { select: { id: true, name: true, code: true } },
        photos: { where: { isCover: true }, take: 1 },
        _count: {
          select: { inspections: true, photos: true, maintenanceLogs: true, documents: true },
        },
      },
    });
    if (!asset) throw new NotFoundException(`Asset ${id} not found`);
    return asset;
  }

  async update(id: string, organizationId: string, updateAssetDto: UpdateAssetDto) {
    const asset = await this.findOne(id, organizationId);

    const changedFields = Object.entries(updateAssetDto).filter(
      ([key, val]) => asset[key as keyof typeof asset] !== val,
    );

    const updated = await this.prisma.asset.update({
      where: { id },
      data: updateAssetDto as any,
    });

    if (changedFields.length > 0) {
      await this.prisma.assetHistory.createMany({
        data: changedFields.map(([field, newValue]) => ({
          assetId: id,
          field,
          oldValue: String(asset[field as keyof typeof asset] ?? ''),
          newValue: String(newValue ?? ''),
          changedBy: organizationId,
        })),
      });
    }

    return updated;
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.asset.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getPhotos(assetId: string, organizationId: string) {
    await this.findOne(assetId, organizationId);
    return this.prisma.assetPhoto.findMany({
      where: { assetId },
      orderBy: [{ isCover: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async addPhoto(assetId: string, organizationId: string, photoData: {
    url: string; thumbnail?: string; caption?: string; takenAt?: Date; isCover?: boolean;
  }) {
    await this.findOne(assetId, organizationId);

    if (photoData.isCover) {
      await this.prisma.assetPhoto.updateMany({
        where: { assetId, isCover: true },
        data: { isCover: false },
      });
    }

    return this.prisma.assetPhoto.create({
      data: { assetId, ...photoData },
    });
  }

  async getMaintenanceLogs(assetId: string, organizationId: string, paginationDto: PaginationDto) {
    await this.findOne(assetId, organizationId);
    const { skip, take } = getPaginationParams(paginationDto);

    const [data, total] = await Promise.all([
      this.prisma.maintenanceLog.findMany({
        where: { assetId },
        skip,
        take,
        orderBy: { performedAt: 'desc' },
      }),
      this.prisma.maintenanceLog.count({ where: { assetId } }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async addMaintenanceLog(
    assetId: string,
    organizationId: string,
    userId: string,
    logData: {
      type: string;
      description: string;
      performedAt: Date;
      cost?: number;
      currency?: string;
      performedBy?: string;
      duration?: number;
      notes?: string;
    },
  ) {
    await this.findOne(assetId, organizationId);
    return this.prisma.maintenanceLog.create({
      data: { assetId, ...logData, createdById: userId },
    });
  }

  async getHistory(assetId: string, organizationId: string) {
    await this.findOne(assetId, organizationId);
    return this.prisma.assetHistory.findMany({
      where: { assetId },
      orderBy: { changedAt: 'desc' },
      take: 50,
    });
  }

  async getAssetStats(organizationId: string) {
    const [byStatus, byType, recentlyUpdated] = await Promise.all([
      this.prisma.asset.groupBy({
        by: ['status'],
        where: { organizationId, deletedAt: null },
        _count: true,
      }),
      this.prisma.asset.groupBy({
        by: ['type'],
        where: { organizationId, deletedAt: null },
        _count: true,
        orderBy: { _count: { type: 'desc' } },
        take: 10,
      }),
      this.prisma.asset.findMany({
        where: { organizationId, deletedAt: null },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: { id: true, name: true, code: true, type: true, status: true, updatedAt: true },
      }),
    ]);

    return { byStatus, byType, recentlyUpdated };
  }

  async findNearby(
    organizationId: string,
    longitude: number,
    latitude: number,
    radiusMeters: number,
  ) {
    return this.prisma.$queryRaw<unknown[]>`
      SELECT 
        a.id, a.name, a.code, a.type, a.status,
        a.longitude, a.latitude,
        ST_Distance(
          ST_SetSRID(ST_MakePoint(a.longitude, a.latitude), 4326)::geography,
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
        ) AS distance_meters
      FROM assets a
      WHERE 
        a.organization_id = ${organizationId}::uuid
        AND a.deleted_at IS NULL
        AND a.longitude IS NOT NULL
        AND a.latitude IS NOT NULL
        AND ST_DWithin(
          ST_SetSRID(ST_MakePoint(a.longitude, a.latitude), 4326)::geography,
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
          ${radiusMeters}
        )
      ORDER BY distance_meters ASC
      LIMIT 50
    `;
  }
}
