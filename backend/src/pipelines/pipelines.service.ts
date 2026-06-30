import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { PipelineType, PipelineStatus } from '@prisma/client';

@Injectable()
export class PipelinesService {
  private readonly logger = new Logger(PipelinesService.name);
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, data: Record<string, unknown>) {
    return this.prisma.pipeline.create({ data: { ...data, organizationId } as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto, filters?: { type?: PipelineType; status?: PipelineStatus }) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = {
      organizationId, deletedAt: null,
      ...(filters?.type && { type: filters.type }),
      ...(filters?.status && { status: filters.status }),
      ...(paginationDto.search && { OR: [
        { name: { contains: paginationDto.search, mode: 'insensitive' as const } },
        { code: { contains: paginationDto.search, mode: 'insensitive' as const } },
      ]}),
    };
    const [data, total] = await Promise.all([
      this.prisma.pipeline.findMany({ where, skip, take, include: { _count: { select: { segments: true } } }, orderBy: { updatedAt: 'desc' } }),
      this.prisma.pipeline.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const pipeline = await this.prisma.pipeline.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { segments: { orderBy: { startKp: 'asc' } } },
    });
    if (!pipeline) throw new NotFoundException(`Pipeline ${id} not found`);
    return pipeline;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.pipeline.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.pipeline.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addSegment(pipelineId: string, organizationId: string, segmentData: Record<string, unknown>) {
    await this.findOne(pipelineId, organizationId);
    return this.prisma.pipelineSegment.create({ data: { pipelineId, ...segmentData } as any });
  }

  async getPipelineStats(organizationId: string) {
    const [byStatus, byType] = await Promise.all([
      this.prisma.pipeline.groupBy({ by: ['status'], where: { organizationId, deletedAt: null }, _count: true }),
      this.prisma.pipeline.groupBy({ by: ['type'], where: { organizationId, deletedAt: null }, _count: true }),
    ]);
    return { byStatus, byType };
  }
}
