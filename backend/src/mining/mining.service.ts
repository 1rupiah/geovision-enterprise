import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';

@Injectable()
export class MiningService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, data: Record<string, unknown>) {
    return this.prisma.miningSite.create({ data: { ...data, organizationId } as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = {
      organizationId, deletedAt: null,
      ...(paginationDto.search && { name: { contains: paginationDto.search, mode: 'insensitive' as const } }),
    };
    const [data, total] = await Promise.all([
      this.prisma.miningSite.findMany({ where, skip, take, include: { _count: { select: { drillholes: true } } }, orderBy: { updatedAt: 'desc' } }),
      this.prisma.miningSite.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const site = await this.prisma.miningSite.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { drillholes: { orderBy: { createdAt: 'desc' }, take: 20 } },
    });
    if (!site) throw new NotFoundException(`Mining site ${id} not found`);
    return site;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.miningSite.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.miningSite.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addDrillhole(siteId: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(siteId, organizationId);
    return this.prisma.drillhole.create({ data: { miningSiteId: siteId, ...data } as any });
  }

  async getDrillholes(siteId: string, organizationId: string, paginationDto: PaginationDto) {
    await this.findOne(siteId, organizationId);
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.drillhole.findMany({ where: { miningSiteId: siteId }, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.drillhole.count({ where: { miningSiteId: siteId } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }
}
