import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, userId: string, data: { type?: NotificationType; title: string; message: string; actionUrl?: string }) {
    return this.prisma.notification.create({ data: { organizationId, userId, ...data } as any });
  }

  async findAll(userId: string, organizationId: string, paginationDto: PaginationDto, unreadOnly?: boolean) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = { userId, organizationId, ...(unreadOnly && { readAt: null }) };
    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.notification.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async markRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({ where: { id, userId }, data: { readAt: new Date() } });
  }

  async markAllRead(userId: string, organizationId: string) {
    return this.prisma.notification.updateMany({ where: { userId, organizationId, readAt: null }, data: { readAt: new Date() } });
  }

  async getUnreadCount(userId: string, organizationId: string) {
    const count = await this.prisma.notification.count({ where: { userId, organizationId, readAt: null } });
    return { count };
  }

  async remove(id: string, userId: string) {
    return this.prisma.notification.delete({ where: { id } });
  }
}
