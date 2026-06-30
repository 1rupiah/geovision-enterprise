import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';
import { SampleType } from '@prisma/client';

@Injectable()
export class EnvironmentalService {
  constructor(private readonly prisma: PrismaService) {}

  async createSite(organizationId: string, data: Record<string, unknown>) {
    return this.prisma.environmentalSite.create({ data: { ...data, organizationId } as any });
  }

  async findAllSites(organizationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const where = { organizationId, deletedAt: null };
    const [data, total] = await Promise.all([
      this.prisma.environmentalSite.findMany({ where, skip, take, include: { _count: { select: { samplingPoints: true, monitoringStations: true } } }, orderBy: { updatedAt: 'desc' } }),
      this.prisma.environmentalSite.count({ where }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOneSite(id: string, organizationId: string) {
    const site = await this.prisma.environmentalSite.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        samplingPoints: { where: { deletedAt: null }, orderBy: { name: 'asc' } },
        monitoringStations: { where: { isActive: true }, orderBy: { name: 'asc' } },
      },
    });
    if (!site) throw new NotFoundException(`Environmental site ${id} not found`);
    return site;
  }

  async updateSite(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOneSite(id, organizationId);
    return this.prisma.environmentalSite.update({ where: { id }, data: data as any });
  }

  async removeSite(id: string, organizationId: string) {
    await this.findOneSite(id, organizationId);
    return this.prisma.environmentalSite.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addSamplingPoint(siteId: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOneSite(siteId, organizationId);
    return this.prisma.samplingPoint.create({ data: { environmentalSiteId: siteId, ...data } as any });
  }

  async getSamplingPoints(siteId: string, organizationId: string, paginationDto: PaginationDto) {
    await this.findOneSite(siteId, organizationId);
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.samplingPoint.findMany({ where: { environmentalSiteId: siteId, deletedAt: null }, skip, take, include: { _count: { select: { samples: true } } } }),
      this.prisma.samplingPoint.count({ where: { environmentalSiteId: siteId, deletedAt: null } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async addSample(samplingPointId: string, data: Record<string, unknown>) {
    const point = await this.prisma.samplingPoint.findUnique({ where: { id: samplingPointId } });
    if (!point) throw new NotFoundException(`Sampling point ${samplingPointId} not found`);
    return this.prisma.environmentalSample.create({ data: { samplingPointId, ...data } as any });
  }

  async getSamples(samplingPointId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.environmentalSample.findMany({ where: { samplingPointId }, skip, take, orderBy: { collectedAt: 'desc' } }),
      this.prisma.environmentalSample.count({ where: { samplingPointId } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async addMonitoringStation(siteId: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOneSite(siteId, organizationId);
    return this.prisma.monitoringStation.create({ data: { environmentalSiteId: siteId, ...data } as any });
  }

  async addStationReading(stationId: string, data: Record<string, unknown>) {
    return this.prisma.stationReading.create({ data: { stationId, ...data } as any });
  }

  async getStationReadings(stationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.stationReading.findMany({ where: { stationId }, skip, take, orderBy: { readingTime: 'desc' } }),
      this.prisma.stationReading.count({ where: { stationId } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }
}
