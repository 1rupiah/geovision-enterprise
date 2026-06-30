import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';

@Injectable()
export class GeothermalService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, data: Record<string, unknown>) {
    return this.prisma.geothermalSite.create({ data: { ...data, organizationId } as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = { organizationId, deletedAt: null };
    const [data, total] = await Promise.all([
      this.prisma.geothermalSite.findMany({ where, skip, take, orderBy: { updatedAt: 'desc' } }),
      this.prisma.geothermalSite.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const site = await this.prisma.geothermalSite.findFirst({ where: { id, organizationId, deletedAt: null } });
    if (!site) throw new NotFoundException(`Geothermal site ${id} not found`);
    return site;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.geothermalSite.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.geothermalSite.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
