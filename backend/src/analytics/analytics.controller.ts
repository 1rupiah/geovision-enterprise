import { Controller, Get, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Analytics')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('executive-dashboard') @ApiOperation({ summary: 'Executive KPI dashboard' })
  getExecutiveDashboard(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.analyticsService.getExecutiveDashboard(orgId);
  }

  @Get('assets') @ApiOperation({ summary: 'Asset analytics' })
  getAssetAnalytics(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.analyticsService.getAssetAnalytics(orgId);
  }

  @Get('environmental') @ApiOperation({ summary: 'Environmental summary' })
  getEnvironmentalSummary(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.analyticsService.getEnvironmentalSummary(orgId);
  }

  @Get('projects/:projectId') @ApiOperation({ summary: 'Project analytics' })
  getProjectAnalytics(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.analyticsService.getProjectAnalytics(orgId, projectId);
  }
}
