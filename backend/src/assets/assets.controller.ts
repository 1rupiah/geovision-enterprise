import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AssetsService, CreateAssetDto, UpdateAssetDto } from './assets.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, AssetStatus } from '@prisma/client';

@ApiTags('Assets')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new asset' })
  @ApiParam({ name: 'orgId' })
  create(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Body() createAssetDto: CreateAssetDto,
  ) {
    return this.assetsService.create(orgId, createAssetDto);
  }

  @Get()
  @ApiOperation({ summary: 'List assets with filtering' })
  @ApiQuery({ name: 'status', enum: AssetStatus, required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'projectId', required: false })
  findAll(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query() paginationDto: PaginationDto,
    @Query('status') status?: AssetStatus,
    @Query('type') type?: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.assetsService.findAll(orgId, paginationDto, { status, type, projectId });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get asset statistics' })
  getStats(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.assetsService.getAssetStats(orgId);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find assets within radius of a point' })
  @ApiQuery({ name: 'longitude', type: 'number' })
  @ApiQuery({ name: 'latitude', type: 'number' })
  @ApiQuery({ name: 'radius', type: 'number', description: 'Radius in meters' })
  findNearby(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query('longitude') longitude: number,
    @Query('latitude') latitude: number,
    @Query('radius') radius: number,
  ) {
    return this.assetsService.findNearby(orgId, Number(longitude), Number(latitude), Number(radius));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get asset by ID' })
  findOne(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.assetsService.findOne(id, orgId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update asset' })
  update(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAssetDto: UpdateAssetDto,
  ) {
    return this.assetsService.update(id, orgId, updateAssetDto);
  }

  @Delete(':id')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete asset (soft delete)' })
  remove(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.assetsService.remove(id, orgId);
  }

  @Get(':id/photos')
  @ApiOperation({ summary: 'Get asset photos' })
  getPhotos(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.assetsService.getPhotos(id, orgId);
  }

  @Post(':id/photos')
  @ApiOperation({ summary: 'Add photo to asset' })
  addPhoto(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() photoData: { url: string; thumbnail?: string; caption?: string; isCover?: boolean },
  ) {
    return this.assetsService.addPhoto(id, orgId, photoData);
  }

  @Get(':id/maintenance')
  @ApiOperation({ summary: 'Get maintenance logs for asset' })
  getMaintenanceLogs(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.assetsService.getMaintenanceLogs(id, orgId, paginationDto);
  }

  @Post(':id/maintenance')
  @ApiOperation({ summary: 'Log maintenance event' })
  addMaintenanceLog(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('sub') userId: string,
    @Body() logData: {
      type: string; description: string; performedAt: Date;
      cost?: number; performedBy?: string; notes?: string;
    },
  ) {
    return this.assetsService.addMaintenanceLog(id, orgId, userId, logData);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get asset change history' })
  getHistory(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.assetsService.getHistory(id, orgId);
  }
}
