import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EnvironmentalService } from './environmental.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Environmental')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/environmental-sites')
export class EnvironmentalController {
  constructor(private readonly environmentalService: EnvironmentalService) {}

  @Post() @ApiOperation({ summary: 'Create environmental site' })
  createSite(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown>) {
    return this.environmentalService.createSite(orgId, body);
  }

  @Get() @ApiOperation({ summary: 'List environmental sites' })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto) {
    return this.environmentalService.findAllSites(orgId, dto);
  }

  @Get(':id') @ApiOperation({ summary: 'Get environmental site' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.environmentalService.findOneSite(id, orgId);
  }

  @Patch(':id') @ApiOperation({ summary: 'Update environmental site' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.environmentalService.updateSite(id, orgId, body);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.environmentalService.removeSite(id, orgId);
  }

  @Post(':id/sampling-points') @ApiOperation({ summary: 'Add sampling point' })
  addSamplingPoint(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.environmentalService.addSamplingPoint(id, orgId, body);
  }

  @Get(':id/sampling-points') @ApiOperation({ summary: 'List sampling points' })
  getSamplingPoints(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Query() dto: PaginationDto) {
    return this.environmentalService.getSamplingPoints(id, orgId, dto);
  }

  @Post(':id/monitoring-stations') @ApiOperation({ summary: 'Add monitoring station' })
  addStation(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.environmentalService.addMonitoringStation(id, orgId, body);
  }
}
