import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { SurveyType, SurveyStatus } from '@prisma/client';

@Injectable()
export class SurveysService {
  constructor(private readonly prisma: PrismaService) {}

  async create(projectId: string, data: Record<string, unknown>) {
    return this.prisma.survey.create({ data: { ...data, projectId } as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto, filters?: { status?: SurveyStatus; type?: SurveyType; projectId?: string }) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = {
      project: { organizationId },
      deletedAt: null,
      ...(filters?.status && { status: filters.status }),
      ...(filters?.type && { type: filters.type }),
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(paginationDto.search && { name: { contains: paginationDto.search, mode: 'insensitive' as const } }),
    };
    const [data, total] = await Promise.all([
      this.prisma.survey.findMany({ where, skip, take,
        include: {
          project: { select: { id: true, name: true, code: true } },
          assignedTo: { select: { id: true, firstName: true, lastName: true } },
          _count: { select: { observations: true } },
        }, orderBy: { updatedAt: 'desc' } }),
      this.prisma.survey.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const survey = await this.prisma.survey.findFirst({
      where: { id, project: { organizationId }, deletedAt: null },
      include: {
        project: { select: { id: true, name: true, code: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        conductedBy: { select: { id: true, firstName: true, lastName: true } },
        observations: { orderBy: { observedAt: 'desc' }, take: 50 },
      },
    });
    if (!survey) throw new NotFoundException(`Survey ${id} not found`);
    return survey;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.survey.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.survey.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addObservation(surveyId: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(surveyId, organizationId);
    return this.prisma.surveyObservation.create({ data: { surveyId, ...data } as any });
  }

  async getObservations(surveyId: string, organizationId: string, paginationDto: PaginationDto) {
    await this.findOne(surveyId, organizationId);
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.surveyObservation.findMany({ where: { surveyId }, skip, take, orderBy: { observedAt: 'desc' } }),
      this.prisma.surveyObservation.count({ where: { surveyId } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }
}
