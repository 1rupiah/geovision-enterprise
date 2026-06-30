import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { AuditAction } from '@prisma/client';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: { organizationId: string; userId?: string; action: AuditAction; entityType: string; entityId?: string; changes?: Record<string, unknown>; ipAddress?: string; userAgent?: string }) {
    return this.prisma.auditLog.create({ data: data as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto, filters?: { action?: AuditAction; entityType?: string; userId?: string }) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = {
      organizationId,
      ...(filters?.action && { action: filters.action }),
      ...(filters?.entityType && { entityType: filters.entityType }),
      ...(filters?.userId && { userId: filters.userId }),
    };
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({ where, skip, take,
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
        orderBy: { createdAt: 'desc' } }),
      this.prisma.auditLog.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }
}
