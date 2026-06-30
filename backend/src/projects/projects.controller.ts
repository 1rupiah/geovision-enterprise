import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Headers,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiHeader,
  ApiQuery,
} from '@nestjs/swagger';
import { ProjectsService, CreateProjectDto, UpdateProjectDto } from './projects.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, ProjectStatus, ProjectType } from '@prisma/client';
import { IsOptional, IsEnum, IsString, MaxLength, IsDateString, IsNumber } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateProjectApiDto implements CreateProjectDto {
  @ApiProperty({ example: 'Permian Basin Development Phase 2' })
  name: string;

  @ApiProperty({ example: 'PBD-2024-002' })
  code: string;

  @ApiPropertyOptional()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: ProjectType, default: ProjectType.OIL_GAS })
  @IsOptional() @IsEnum(ProjectType)
  type?: ProjectType;

  @ApiPropertyOptional({ example: '2024-01-15' })
  @IsOptional()
  startDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  endDate?: Date;

  @ApiPropertyOptional({ example: 2500000 })
  @IsOptional() @Type(() => Number)
  budget?: number;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional({ example: 'US' })
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: 'Texas' })
  @IsOptional()
  region?: string;

  @ApiPropertyOptional({ example: 'Pioneer Natural Resources' })
  @IsOptional()
  client?: string;

  @ApiPropertyOptional()
  @IsOptional()
  contractNumber?: string;

  @ApiPropertyOptional({ type: [String], example: ['exploration', 'permian'] })
  @IsOptional()
  tags?: string[];
}

@ApiTags('Projects')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new GIS project' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  @ApiResponse({ status: 201, description: 'Project created successfully' })
  create(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Body() createProjectDto: CreateProjectApiDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.projectsService.create(orgId, createProjectDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all projects in organization' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  @ApiQuery({ name: 'status', enum: ProjectStatus, required: false })
  @ApiQuery({ name: 'type', enum: ProjectType, required: false })
  findAll(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query() paginationDto: PaginationDto,
    @Query('status') status?: ProjectStatus,
    @Query('type') type?: ProjectType,
  ) {
    return this.projectsService.findAll(orgId, paginationDto, { status, type });
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get project status summary for organization' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  getSummary(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.projectsService.getProjectSummary(orgId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get project by ID' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  findOne(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.projectsService.findOne(id, orgId);
  }

  @Patch(':id')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update project' })
  @ApiParam({ name: 'orgId', description: 'Organization UUID' })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  update(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.update(id, orgId, updateProjectDto);
  }

  @Delete(':id')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Archive/delete project' })
  remove(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.projectsService.remove(id, orgId);
  }

  @Get(':id/layers')
  @ApiOperation({ summary: 'Get map layers for project' })
  getProjectLayers(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.projectsService.getProjectLayers(id, orgId);
  }

  @Post(':id/layers/:layerId')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.GIS_ANALYST)
  @ApiOperation({ summary: 'Add layer to project' })
  addLayer(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('layerId', ParseUUIDPipe) layerId: string,
  ) {
    return this.projectsService.addLayer(id, layerId, orgId);
  }

  @Delete(':id/layers/:layerId')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.GIS_ANALYST)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove layer from project' })
  removeLayer(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('layerId', ParseUUIDPipe) layerId: string,
  ) {
    return this.projectsService.removeLayer(id, layerId);
  }

  @Post(':id/members')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Add member to project' })
  addMember(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { userId: string; role: string },
  ) {
    return this.projectsService.addMember(id, body.userId, body.role, orgId);
  }
}
