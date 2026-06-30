import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { InviteUserDto } from './dto/invite-user.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { UserRole } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrganizationsService {
  private readonly logger = new Logger(OrganizationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createOrganizationDto: CreateOrganizationDto, userId: string) {
    const slug = this.generateSlug(createOrganizationDto.name);

    const existing = await this.prisma.organization.findFirst({
      where: { slug: { startsWith: slug } },
      orderBy: { createdAt: 'desc' },
    });

    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    return this.prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          ...createOrganizationDto,
          slug: finalSlug,
        },
      });

      await tx.organizationUser.create({
        data: {
          organizationId: organization.id,
          userId,
          role: UserRole.ORG_ADMIN,
          isOwner: true,
        },
      });

      return organization;
    });
  }

  async findAll(userId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);

    const [data, total] = await Promise.all([
      this.prisma.organization.findMany({
        where: {
          users: { some: { userId } },
          deletedAt: null,
        },
        skip,
        take,
        include: {
          _count: {
            select: {
              users: true,
              projects: true,
              assets: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.organization.count({
        where: { users: { some: { userId } }, deletedAt: null },
      }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id, deletedAt: null },
      include: {
        _count: {
          select: {
            users: true,
            projects: true,
            assets: true,
            wells: true,
            pipelines: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException(`Organization ${id} not found`);
    }

    return organization;
  }

  async findBySlug(slug: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { slug, deletedAt: null },
    });

    if (!organization) {
      throw new NotFoundException(`Organization with slug '${slug}' not found`);
    }

    return organization;
  }

  async update(id: string, updateOrganizationDto: UpdateOrganizationDto) {
    await this.findOne(id);

    return this.prisma.organization.update({
      where: { id },
      data: updateOrganizationDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.organization.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getMembers(organizationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);

    const [data, total] = await Promise.all([
      this.prisma.organizationUser.findMany({
        where: { organizationId },
        skip,
        take,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              avatar: true,
              title: true,
              status: true,
              lastLoginAt: true,
            },
          },
        },
        orderBy: { joinedAt: 'desc' },
      }),
      this.prisma.organizationUser.count({ where: { organizationId } }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async inviteUser(organizationId: string, inviteUserDto: InviteUserDto, invitedById: string) {
    const organization = await this.findOne(organizationId);

    const existingUser = await this.prisma.user.findUnique({
      where: { email: inviteUserDto.email.toLowerCase() },
    });

    if (existingUser) {
      const existingMember = await this.prisma.organizationUser.findUnique({
        where: {
          organizationId_userId: { organizationId, userId: existingUser.id },
        },
      });

      if (existingMember) {
        throw new ConflictException('User is already a member of this organization');
      }
    }

    const invitation = await this.prisma.invitation.create({
      data: {
        organizationId,
        email: inviteUserDto.email.toLowerCase(),
        role: inviteUserDto.role || UserRole.VIEWER,
        token: uuidv4(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        invitedById,
      },
    });

    this.logger.log(`Invitation sent to ${inviteUserDto.email} for org ${organizationId}`);

    return {
      message: `Invitation sent to ${inviteUserDto.email}`,
      invitationId: invitation.id,
    };
  }

  async updateMemberRole(
    organizationId: string,
    userId: string,
    updateMemberRoleDto: UpdateMemberRoleDto,
    requesterId: string,
  ) {
    const member = await this.prisma.organizationUser.findUnique({
      where: { organizationId_userId: { organizationId, userId } },
    });

    if (!member) {
      throw new NotFoundException('User is not a member of this organization');
    }

    if (member.isOwner) {
      throw new ForbiddenException('Cannot change the role of the organization owner');
    }

    if (userId === requesterId) {
      throw new ForbiddenException('You cannot change your own role');
    }

    return this.prisma.organizationUser.update({
      where: { organizationId_userId: { organizationId, userId } },
      data: { role: updateMemberRoleDto.role },
    });
  }

  async removeMember(organizationId: string, userId: string, requesterId: string) {
    const member = await this.prisma.organizationUser.findUnique({
      where: { organizationId_userId: { organizationId, userId } },
    });

    if (!member) {
      throw new NotFoundException('User is not a member of this organization');
    }

    if (member.isOwner) {
      throw new ForbiddenException('Cannot remove the organization owner');
    }

    if (userId === requesterId) {
      throw new ForbiddenException('You cannot remove yourself from the organization');
    }

    return this.prisma.organizationUser.delete({
      where: { organizationId_userId: { organizationId, userId } },
    });
  }

  async getStats(organizationId: string) {
    const [
      projectCount,
      userCount,
      assetCount,
      wellCount,
      pipelineCount,
      surveyCount,
      inspectionCount,
    ] = await Promise.all([
      this.prisma.project.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.organizationUser.count({ where: { organizationId } }),
      this.prisma.asset.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.well.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.pipeline.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.survey.count({
        where: { project: { organizationId }, deletedAt: null },
      }),
      this.prisma.inspection.count({
        where: { project: { organizationId }, deletedAt: null },
      }),
    ]);

    return {
      projects: projectCount,
      users: userCount,
      assets: assetCount,
      wells: wellCount,
      pipelines: pipelineCount,
      surveys: surveyCount,
      inspections: inspectionCount,
    };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }
}
