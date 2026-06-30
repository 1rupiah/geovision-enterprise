import { Controller, Get, Post, Body, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SpatialService } from './spatial.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Spatial')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/spatial')
export class SpatialController {
  constructor(private readonly spatialService: SpatialService) {}

  @Get('bbox') @ApiOperation({ summary: 'Query all entities within bounding box' })
  @ApiQuery({ name: 'minLon', type: 'number' }) @ApiQuery({ name: 'minLat', type: 'number' })
  @ApiQuery({ name: 'maxLon', type: 'number' }) @ApiQuery({ name: 'maxLat', type: 'number' })
  bboxQuery(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query('minLon') minLon: number, @Query('minLat') minLat: number,
    @Query('maxLon') maxLon: number, @Query('maxLat') maxLat: number,
  ) {
    return this.spatialService.bboxQuery(orgId, +minLon, +minLat, +maxLon, +maxLat);
  }

  @Get('cluster') @ApiOperation({ summary: 'Get spatial clusters for map rendering' })
  @ApiQuery({ name: 'zoom', type: 'number' })
  @ApiQuery({ name: 'minLon', type: 'number' }) @ApiQuery({ name: 'minLat', type: 'number' })
  @ApiQuery({ name: 'maxLon', type: 'number' }) @ApiQuery({ name: 'maxLat', type: 'number' })
  getCluster(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query('zoom') zoom: number, @Query('minLon') minLon: number, @Query('minLat') minLat: number,
    @Query('maxLon') maxLon: number, @Query('maxLat') maxLat: number,
  ) {
    return this.spatialService.getCluster(orgId, +zoom, +minLon, +minLat, +maxLon, +maxLat);
  }

  @Post('point-in-polygon') @ApiOperation({ summary: 'Test if point is inside polygon' })
  pointInPolygon(@Body() body: { longitude: number; latitude: number; polygon: Record<string, unknown> }) {
    return this.spatialService.pointInPolygon(body.longitude, body.latitude, body.polygon);
  }

  @Get('distance') @ApiOperation({ summary: 'Measure distance between two points' })
  @ApiQuery({ name: 'lon1', type: 'number' }) @ApiQuery({ name: 'lat1', type: 'number' })
  @ApiQuery({ name: 'lon2', type: 'number' }) @ApiQuery({ name: 'lat2', type: 'number' })
  measureDistance(
    @Query('lon1') lon1: number, @Query('lat1') lat1: number,
    @Query('lon2') lon2: number, @Query('lat2') lat2: number,
  ) {
    return this.spatialService.measureDistance(+lon1, +lat1, +lon2, +lat2);
  }

  @Get('buffer') @ApiOperation({ summary: 'Generate buffer polygon around a point' })
  @ApiQuery({ name: 'longitude', type: 'number' }) @ApiQuery({ name: 'latitude', type: 'number' })
  @ApiQuery({ name: 'radius', type: 'number', description: 'Radius in meters' })
  buffer(@Query('longitude') lon: number, @Query('latitude') lat: number, @Query('radius') radius: number) {
    return this.spatialService.buffer(+lon, +lat, +radius);
  }

  @Get('search') @ApiOperation({ summary: 'Global spatial entity search' })
  @ApiQuery({ name: 'q', description: 'Search query' })
  search(@Param('orgId', ParseUUIDPipe) orgId: string, @Query('q') q: string) {
    return this.spatialService.globalSearch(orgId, q);
  }
}
