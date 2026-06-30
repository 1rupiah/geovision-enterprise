import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GeofencingService } from './geofencing.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Geofencing')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/geofences')
export class GeofencingController {
  constructor(private readonly geofencingService: GeofencingService) {}

  @Post() @ApiOperation({ summary: 'Create geofence' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown>) {
    return this.geofencingService.create(orgId, body);
  }
  @Get() @ApiOperation({ summary: 'List geofences' })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto) {
    return this.geofencingService.findAll(orgId, dto);
  }
  @Get('check-point') @ApiOperation({ summary: 'Check which geofences contain a point' })
  checkPoint(@Param('orgId', ParseUUIDPipe) orgId: string, @Query('longitude') lon: number, @Query('latitude') lat: number) {
    return this.geofencingService.checkPoint(orgId, +lon, +lat);
  }
  @Get(':id') @ApiOperation({ summary: 'Get geofence' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.geofencingService.findOne(id, orgId);
  }
  @Patch(':id') @ApiOperation({ summary: 'Update geofence' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.geofencingService.update(id, orgId, body);
  }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.geofencingService.remove(id, orgId);
  }
}
