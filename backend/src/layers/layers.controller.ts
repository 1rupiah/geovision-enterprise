import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { LayersService, CreateLayerDto, UpdateLayerDto } from './layers.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, LayerType } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Layers')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/layers')
export class LayersController {
  constructor(private readonly layersService: LayersService) {}

  @Post()
  @Roles(UserRole.GIS_ANALYST, UserRole.PROJECT_MANAGER, UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new map layer' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  create(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Body() createLayerDto: CreateLayerDto,
  ) {
    return this.layersService.create(orgId, createLayerDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all layers in organization' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  @ApiQuery({ name: 'type', enum: LayerType, required: false })
  findAll(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query() paginationDto: PaginationDto,
    @Query('type') type?: LayerType,
  ) {
    return this.layersService.findAll(orgId, paginationDto, { type });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get layer by ID' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  @ApiParam({ name: 'id', description: 'Layer UUID' })
  findOne(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.layersService.findOne(id, orgId);
  }

  @Patch(':id')
  @Roles(UserRole.GIS_ANALYST, UserRole.PROJECT_MANAGER, UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Update layer properties' })
  update(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateLayerDto: UpdateLayerDto,
  ) {
    return this.layersService.update(id, orgId, updateLayerDto);
  }

  @Patch(':id/style')
  @Roles(UserRole.GIS_ANALYST, UserRole.PROJECT_MANAGER, UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Update layer visual style' })
  updateStyle(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { style: Record<string, unknown> },
  ) {
    return this.layersService.updateStyle(id, orgId, body.style);
  }

  @Delete(':id')
  @Roles(UserRole.GIS_ANALYST, UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a layer' })
  remove(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.layersService.remove(id, orgId);
  }

  @Get(':id/features')
  @ApiOperation({ summary: 'Get layer features (GeoJSON records)' })
  getFeatures(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.layersService.getFeatures(id, orgId, paginationDto);
  }

  @Post(':id/features')
  @Roles(UserRole.GIS_ANALYST, UserRole.PROJECT_MANAGER, UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Add features to layer' })
  addFeatures(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { features: Array<{ featureId: string; properties: Record<string, unknown> }> },
  ) {
    return this.layersService.addFeatures(id, orgId, body.features);
  }

  @Get(':id/versions')
  @ApiOperation({ summary: 'Get layer version history' })
  getVersions(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.layersService.getVersions(id, orgId);
  }
}
