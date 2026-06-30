import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { InspectionType, InspectionStatus, InspectionSeverity } from '@prisma/client';

@Injectable()
export class InspectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Record<string, unknown> & { projectId: string; inspectorId: string }) {
    return this.prisma.inspection.create({ data: data as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto, filters?: { status?: InspectionStatus; type?: InspectionType; projectId?: string; assetId?: string }) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = {
      project: { organizationId },
      deletedAt: null,
      ...(filters?.status && { status: filters.status }),
      ...(filters?.type && { type: filters.type }),
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(filters?.assetId && { assetId: filters.assetId }),
      ...(paginationDto.search && { title: { contains: paginationDto.search, mode: 'insensitive' as const } }),
    };
    const [data, total] = await Promise.all([
      this.prisma.inspection.findMany({ where, skip, take,
        include: {
          project: { select: { id: true, name: true } },
          asset: { select: { id: true, name: true, code: true } },
          inspector: { select: { id: true, firstName: true, lastName: true } },
          _count: { select: { items: true, photos: true } },
        }, orderBy: { updatedAt: 'desc' } }),
      this.prisma.inspection.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const inspection = await this.prisma.inspection.findFirst({
      where: { id, project: { organizationId }, deletedAt: null },
      include: {
        project: { select: { id: true, name: true, code: true } },
        asset: true,
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
        items: { orderBy: { order: 'asc' } },
        photos: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!inspection) throw new NotFoundException(`Inspection ${id} not found`);
    return inspection;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.inspection.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.inspection.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addItem(inspectionId: string, organizationId: string, item: Record<string, unknown>) {
    await this.findOne(inspectionId, organizationId);
    return this.prisma.inspectionItem.create({ data: { inspectionId, ...item } as any });
  }

  async updateItem(inspectionId: string, itemId: string, data: Record<string, unknown>) {
    return this.prisma.inspectionItem.update({ where: { id: itemId }, data: data as any });
  }

  async addPhoto(inspectionId: string, organizationId: string, photo: Record<string, unknown>) {
    await this.findOne(inspectionId, organizationId);
    return this.prisma.inspectionPhoto.create({ data: { inspectionId, ...photo } as any });
  }

  async complete(id: string, organizationId: string, signature?: string) {
    await this.findOne(id, organizationId);
    const items = await this.prisma.inspectionItem.findMany({ where: { inspectionId: id } });
    const passedCount = items.filter(i => i.passed === true).length;
    const failedCount = items.filter(i => i.passed === false).length;
    const naCount = items.filter(i => i.passed === null).length;
    const score = items.length > 0 ? (passedCount / (passedCount + failedCount)) * 100 : null;

    return this.prisma.inspection.update({
      where: { id },
      data: { status: 'COMPLETED', completedAt: new Date(), signature, passedCount, failedCount, naCount, score: score || undefined },
    });
  }

  async getStats(organizationId: string) {
    const [byStatus, bySeverity, recent] = await Promise.all([
      this.prisma.inspection.groupBy({ by: ['status'], where: { project: { organizationId }, deletedAt: null }, _count: true }),
      this.prisma.inspection.groupBy({ by: ['severity'], where: { project: { organizationId }, deletedAt: null }, _count: true }),
      this.prisma.inspection.findMany({ where: { project: { organizationId }, deletedAt: null }, orderBy: { updatedAt: 'desc' }, take: 5, select: { id: true, title: true, status: true, severity: true, updatedAt: true } }),
    ]);
    return { byStatus, bySeverity, recent };
  }
}
