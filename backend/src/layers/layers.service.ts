import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  PaginationDto,
  createPaginatedResult,
  getPaginationParams,
} from '../common/dto/pagination.dto';
import { LayerType, LayerGeometryType } from '@prisma/client';

export interface CreateLayerDto {
  name: string;
  description?: string;
  type: LayerType;
  geometryType?: LayerGeometryType;
  sourceUrl?: string;
  attribution?: string;
  minZoom?: number;
  maxZoom?: number;
  opacity?: number;
  visible?: boolean;
  style?: Record<string, unknown>;
  crs?: string;
  tags?: string[];
  isPublic?: boolean;
}

export interface UpdateLayerDto extends Partial<CreateLayerDto> {
  filters?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class LayersService {
  private readonly logger = new Logger(LayersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, createLayerDto: CreateLayerDto) {
    return this.prisma.layer.create({
      data: {
        ...createLayerDto,
        organizationId,
        style: (createLayerDto.style || {}) as any,
      },
    });
  }

  async findAll(
    organizationId: string,
    paginationDto: PaginationDto,
    filters?: { type?: LayerType; geometryType?: LayerGeometryType },
  ) {
    const { skip, take } = getPaginationParams(paginationDto);
    const search = paginationDto.search;

    const where = {
      organizationId,
      deletedAt: null,
      ...(filters?.type && { type: filters.type }),
      ...(filters?.geometryType && { geometryType: filters.geometryType }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.layer.findMany({
        where,
        skip,
        take,
        orderBy: { updatedAt: 'desc' },
        include: {
          _count: { select: { features: true, projectLayers: true } },
        },
      }),
      this.prisma.layer.count({ where }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const layer = await this.prisma.layer.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        _count: { select: { features: true, projectLayers: true } },
        layerVersions: { orderBy: { version: 'desc' }, take: 5 },
      },
    });

    if (!layer) throw new NotFoundException(`Layer ${id} not found`);
    return layer;
  }

  async update(id: string, organizationId: string, updateLayerDto: UpdateLayerDto) {
    await this.findOne(id, organizationId);
    return this.prisma.layer.update({
      where: { id },
      data: { ...(updateLayerDto as any), version: { increment: 1 } },
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.layer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getFeatures(layerId: string, organizationId: string, paginationDto: PaginationDto) {
    await this.findOne(layerId, organizationId);
    const { skip, take } = getPaginationParams(paginationDto);

    const [data, total] = await Promise.all([
      this.prisma.layerFeature.findMany({
        where: { layerId, deletedAt: null },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.layerFeature.count({ where: { layerId, deletedAt: null } }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async addFeatures(
    layerId: string,
    organizationId: string,
    features: Array<{ featureId: string; properties: Record<string, unknown> }>,
  ) {
    await this.findOne(layerId, organizationId);

    const created = await this.prisma.layerFeature.createMany({
      data: features.map((f) => ({
        layerId,
        featureId: f.featureId,
        properties: f.properties as any,
      })),
      skipDuplicates: true,
    });

    await this.prisma.layer.update({
      where: { id: layerId },
      data: { featureCount: { increment: created.count } },
    });

    return { created: created.count };
  }

  async updateStyle(id: string, organizationId: string, style: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.layer.update({
      where: { id },
      data: { style: style as any },
    });
  }

  async getVersions(layerId: string, organizationId: string) {
    await this.findOne(layerId, organizationId);
    return this.prisma.layerVersion.findMany({
      where: { layerId },
      orderBy: { version: 'desc' },
    });
  }

  async getPublicLayers(paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.layer.findMany({
        where: { isPublic: true, deletedAt: null },
        skip,
        take,
        orderBy: { name: 'asc' },
      }),
      this.prisma.layer.count({ where: { isPublic: true, deletedAt: null } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }
}
