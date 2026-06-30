import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  PaginationDto,
  createPaginatedResult,
  getPaginationParams,
} from '../common/dto/pagination.dto';
import { ProjectStatus, ProjectType } from '@prisma/client';

export interface CreateProjectDto {
  name: string;
  code: string;
  description?: string;
  type?: ProjectType;
  startDate?: Date;
  endDate?: Date;
  budget?: number;
  currency?: string;
  country?: string;
  region?: string;
  client?: string;
  contractNumber?: string;
  tags?: string[];
}

export interface UpdateProjectDto extends Partial<CreateProjectDto> {
  status?: ProjectStatus;
}

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, createProjectDto: CreateProjectDto, userId: string) {
    const existing = await this.prisma.project.findFirst({
      where: { organizationId, code: createProjectDto.code, deletedAt: null },
    });

    if (existing) {
      throw new ConflictException(`Project code '${createProjectDto.code}' is already in use`);
    }

    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          ...createProjectDto,
          organizationId,
          createdById: userId,
          status: ProjectStatus.DRAFT,
        },
      });

      await tx.projectMember.create({
        data: {
          projectId: project.id,
          userId,
          role: 'PROJECT_MANAGER',
        },
      });

      return project;
    });
  }

  async findAll(
    organizationId: string,
    paginationDto: PaginationDto,
    filters?: { status?: ProjectStatus; type?: ProjectType },
  ) {
    const { skip, take } = getPaginationParams(paginationDto);
    const search = paginationDto.search;

    const where = {
      organizationId,
      deletedAt: null,
      ...(filters?.status && { status: filters.status }),
      ...(filters?.type && { type: filters.type }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { code: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
          { client: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take,
        include: {
          createdBy: {
            select: { id: true, firstName: true, lastName: true, avatar: true },
          },
          _count: {
            select: {
              members: true,
              surveys: true,
              inspections: true,
              assets: true,
            },
          },
        },
        orderBy: [
          { status: 'asc' },
          { updatedAt: 'desc' },
        ],
      }),
      this.prisma.project.count({ where }),
    ]);

    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        createdBy: {
          select: { id: true, firstName: true, lastName: true, avatar: true, email: true },
        },
        members: true,
        _count: {
          select: {
            surveys: true,
            inspections: true,
            assets: true,
            layers: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }

    return project;
  }

  async update(id: string, organizationId: string, updateProjectDto: UpdateProjectDto) {
    await this.findOne(id, organizationId);

    return this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);

    return this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getProjectLayers(projectId: string, organizationId: string) {
    await this.findOne(projectId, organizationId);

    return this.prisma.projectLayer.findMany({
      where: { projectId },
      include: {
        layer: true,
      },
      orderBy: { order: 'asc' },
    });
  }

  async addLayer(projectId: string, layerId: string, organizationId: string) {
    await this.findOne(projectId, organizationId);

    const existing = await this.prisma.projectLayer.findUnique({
      where: { projectId_layerId: { projectId, layerId } },
    });

    if (existing) {
      throw new ConflictException('Layer is already added to this project');
    }

    const maxOrder = await this.prisma.projectLayer.aggregate({
      where: { projectId },
      _max: { order: true },
    });

    return this.prisma.projectLayer.create({
      data: {
        projectId,
        layerId,
        order: (maxOrder._max.order || 0) + 1,
      },
    });
  }

  async removeLayer(projectId: string, layerId: string) {
    return this.prisma.projectLayer.delete({
      where: { projectId_layerId: { projectId, layerId } },
    });
  }

  async getProjectSummary(organizationId: string) {
    const projects = await this.prisma.project.groupBy({
      by: ['status', 'type'],
      where: { organizationId, deletedAt: null },
      _count: true,
    });

    return projects;
  }

  async addMember(projectId: string, userId: string, role: string, organizationId: string) {
    await this.findOne(projectId, organizationId);

    return this.prisma.projectMember.upsert({
      where: { projectId_userId: { projectId, userId } },
      create: { projectId, userId, role: role as any },
      update: { role: role as any },
    });
  }
}
