import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';

@Injectable()
export class FilesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string, paginationDto: PaginationDto, projectId?: string) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = { organizationId, deletedAt: null, ...(projectId && { projectId }) };
    const [data, total] = await Promise.all([
      this.prisma.fileUpload.findMany({ where, skip, take, include: { uploadedBy: { select: { id: true, firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } }),
      this.prisma.fileUpload.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async create(organizationId: string, userId: string, data: Record<string, unknown>) {
    return this.prisma.fileUpload.create({ data: { organizationId, uploadedById: userId, ...data } as any });
  }

  async remove(id: string, organizationId: string) {
    return this.prisma.fileUpload.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
