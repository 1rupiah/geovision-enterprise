import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getExecutiveDashboard(organizationId: string) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalProjects, activeProjects, totalAssets, operationalAssets,
      totalWells, totalPipelines, totalInspections, criticalInspections,
      recentSurveys, pendingInspections, assetsByStatus, projectsByType,
      inspectionTrend,
    ] = await Promise.all([
      this.prisma.project.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.project.count({ where: { organizationId, deletedAt: null, status: 'ACTIVE' } }),
      this.prisma.asset.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.asset.count({ where: { organizationId, deletedAt: null, status: 'OPERATIONAL' } }),
      this.prisma.well.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.pipeline.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.inspection.count({ where: { project: { organizationId }, deletedAt: null } }),
      this.prisma.inspection.count({ where: { project: { organizationId }, deletedAt: null, severity: 'CRITICAL' } }),
      this.prisma.survey.count({ where: { project: { organizationId }, deletedAt: null, createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.inspection.count({ where: { project: { organizationId }, deletedAt: null, status: 'SCHEDULED' } }),
      this.prisma.asset.groupBy({ by: ['status'], where: { organizationId, deletedAt: null }, _count: true }),
      this.prisma.project.groupBy({ by: ['type'], where: { organizationId, deletedAt: null }, _count: true }),
      this.prisma.inspection.groupBy({
        by: ['status'],
        where: { project: { organizationId }, deletedAt: null, createdAt: { gte: thirtyDaysAgo } },
        _count: true,
      }),
    ]);

    return {
      kpis: {
        totalProjects, activeProjects,
        totalAssets, operationalAssets,
        assetOperationalRate: totalAssets > 0 ? Math.round((operationalAssets / totalAssets) * 100) : 0,
        totalWells, totalPipelines,
        totalInspections, criticalInspections, pendingInspections,
        recentSurveys,
      },
      charts: { assetsByStatus, projectsByType, inspectionTrend },
      lastUpdated: new Date().toISOString(),
    };
  }

  async getProjectAnalytics(organizationId: string, projectId: string) {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, organizationId, deletedAt: null },
      include: {
        _count: { select: { members: true, surveys: true, inspections: true, assets: true, layers: true } },
      },
    });

    const [inspectionsByStatus, surveysByType, recentActivity] = await Promise.all([
      this.prisma.inspection.groupBy({ by: ['status'], where: { projectId, deletedAt: null }, _count: true }),
      this.prisma.survey.groupBy({ by: ['type'], where: { projectId, deletedAt: null }, _count: true }),
      this.prisma.auditLog.findMany({
        where: { entityId: projectId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { user: { select: { firstName: true, lastName: true } } },
      }),
    ]);

    return { project, inspectionsByStatus, surveysByType, recentActivity };
  }

  async getAssetAnalytics(organizationId: string) {
    const [byStatus, byType, maintenanceDue, recentlyUpdated] = await Promise.all([
      this.prisma.asset.groupBy({ by: ['status'], where: { organizationId, deletedAt: null }, _count: true }),
      this.prisma.asset.groupBy({ by: ['type'], where: { organizationId, deletedAt: null }, _count: true, orderBy: { _count: { type: 'desc' } }, take: 10 }),
      this.prisma.asset.count({ where: { organizationId, deletedAt: null, nextMaintenanceAt: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } } }),
      this.prisma.asset.findMany({ where: { organizationId, deletedAt: null }, orderBy: { updatedAt: 'desc' }, take: 10, select: { id: true, name: true, code: true, type: true, status: true, updatedAt: true } }),
    ]);
    return { byStatus, byType, maintenanceDue, recentlyUpdated };
  }

  async getEnvironmentalSummary(organizationId: string) {
    const [totalSites, activeSites, totalSamplingPoints, recentSamples, stationCount] = await Promise.all([
      this.prisma.environmentalSite.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.environmentalSite.count({ where: { organizationId, deletedAt: null, status: 'OPERATIONAL' } }),
      this.prisma.samplingPoint.count({ where: { environmentalSite: { organizationId }, deletedAt: null } }),
      this.prisma.environmentalSample.count({ where: { samplingPoint: { environmentalSite: { organizationId } }, collectedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
      this.prisma.monitoringStation.count({ where: { environmentalSite: { organizationId }, isActive: true } }),
    ]);
    return { totalSites, activeSites, totalSamplingPoints, recentSamples, stationCount };
  }
}
