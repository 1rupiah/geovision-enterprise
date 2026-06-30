import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getSystemStats() {
    const [orgCount, userCount, projectCount, assetCount] = await Promise.all([
      this.prisma.organization.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.project.count({ where: { deletedAt: null } }),
      this.prisma.asset.count({ where: { deletedAt: null } }),
    ]);
    return { orgCount, userCount, projectCount, assetCount, timestamp: new Date().toISOString() };
  }

  async listOrganizations(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.organization.findMany({ where: { deletedAt: null }, skip, take: limit, include: { _count: { select: { users: true, projects: true } } }, orderBy: { createdAt: 'desc' } }),
      this.prisma.organization.count({ where: { deletedAt: null } }),
    ]);
    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async suspendOrganization(id: string) {
    return this.prisma.organization.update({ where: { id }, data: { status: 'SUSPENDED' } });
  }

  async activateOrganization(id: string) {
    return this.prisma.organization.update({ where: { id }, data: { status: 'ACTIVE' } });
  }

  async updateSystemSetting(key: string, value: unknown, userId?: string) {
    return this.prisma.systemSetting.upsert({
      where: { key },
      create: { key, value: value as any, updatedById: userId },
      update: { value: value as any, updatedById: userId },
    });
  }

  async getSystemSettings() {
    return this.prisma.systemSetting.findMany({ where: { isPublic: false } });
  }
}
