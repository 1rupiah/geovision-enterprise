import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { WellType, WellStatus } from '@prisma/client';

@Injectable()
export class WellsService {
  private readonly logger = new Logger(WellsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, data: Record<string, unknown>) {
    return this.prisma.well.create({ data: { ...data, organizationId } as any });
  }

  async findAll(
    organizationId: string,
    paginationDto: PaginationDto,
    filters?: { type?: WellType; status?: WellStatus },
  ) {
    const { skip, take } = getPaginationParams(paginationDto);
    const search = paginationDto.search;

    const where = {
      organizationId,
      deletedAt: null,
      ...(filters?.type && { type: filters.type }),
      ...(filters?.status && { status: filters.status }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { apiNumber: { contains: search, mode: 'insensitive' as const } },
          { field: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.well.findMany({
        where, skip, take,
        include: { _count: { select: { production: true, completions: true } } },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.well.count({ where }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const well = await this.prisma.well.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        production: { orderBy: { reportDate: 'desc' }, take: 12 },
        completions: { orderBy: { completionDate: 'desc' } },
      },
    });
    if (!well) throw new NotFoundException(`Well ${id} not found`);
    return well;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.well.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.well.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addProductionRecord(wellId: string, organizationId: string, productionData: Record<string, unknown>) {
    await this.findOne(wellId, organizationId);
    return this.prisma.wellProduction.create({ data: { wellId, ...productionData } as any });
  }

  async getProductionHistory(wellId: string, organizationId: string, paginationDto: PaginationDto) {
    await this.findOne(wellId, organizationId);
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.wellProduction.findMany({
        where: { wellId }, skip, take, orderBy: { reportDate: 'desc' },
      }),
      this.prisma.wellProduction.count({ where: { wellId } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async getWellStats(organizationId: string) {
    const [byStatus, byType] = await Promise.all([
      this.prisma.well.groupBy({
        by: ['status'], where: { organizationId, deletedAt: null }, _count: true,
      }),
      this.prisma.well.groupBy({
        by: ['type'], where: { organizationId, deletedAt: null }, _count: true,
      }),
    ]);
    return { byStatus, byType };
  }
}
