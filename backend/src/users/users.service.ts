import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const search = paginationDto.search;

    const where = {
      organizations: {
        some: { organizationId },
      },
      deletedAt: null,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          avatar: true,
          phone: true,
          title: true,
          department: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          organizations: {
            where: { organizationId },
            select: { role: true, isOwner: true, joinedAt: true },
          },
        },
        orderBy: [
          { firstName: 'asc' },
          { lastName: 'asc' },
        ],
      }),
      this.prisma.user.count({ where }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        phone: true,
        title: true,
        department: true,
        bio: true,
        status: true,
        emailVerified: true,
        mfaEnabled: true,
        lastLoginAt: true,
        preferences: true,
        metadata: true,
        createdAt: true,
        updatedAt: true,
        organizations: {
          include: {
            organization: {
              select: { id: true, name: true, slug: true, logo: true, plan: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    return user;
  }

  async update(userId: string, updateUserDto: UpdateUserDto) {
    await this.findOne(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        phone: true,
        title: true,
        department: true,
        bio: true,
        status: true,
        updatedAt: true,
      },
    });
  }

  async updatePreferences(userId: string, updatePreferencesDto: UpdatePreferencesDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { preferences: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const merged = {
      ...(user.preferences as object),
      ...updatePreferencesDto.preferences,
    };

    return this.prisma.user.update({
      where: { id: userId },
      data: { preferences: merged as any },
      select: { id: true, preferences: true },
    });
  }

  async deactivate(userId: string, requesterId: string) {
    if (userId === requesterId) {
      throw new ForbiddenException('You cannot deactivate your own account');
    }

    await this.findOne(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: { status: 'INACTIVE' },
      select: { id: true, status: true },
    });
  }

  async remove(userId: string, requesterId: string) {
    if (userId === requesterId) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    await this.findOne(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: { deletedAt: new Date() },
    });
  }

  async getActivityLog(userId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where: { userId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count({ where: { userId } }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }
}
