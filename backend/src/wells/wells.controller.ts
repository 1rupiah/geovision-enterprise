import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { WellsService } from './wells.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, WellType, WellStatus } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Wells')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/wells')
export class WellsController {
  constructor(private readonly wellsService: WellsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new well' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown>) {
    return this.wellsService.create(orgId, body);
  }

  @Get()
  @ApiOperation({ summary: 'List wells with filtering' })
  @ApiQuery({ name: 'type', enum: WellType, required: false })
  @ApiQuery({ name: 'status', enum: WellStatus, required: false })
  findAll(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Query() paginationDto: PaginationDto,
    @Query('type') type?: WellType,
    @Query('status') status?: WellStatus,
  ) {
    return this.wellsService.findAll(orgId, paginationDto, { type, status });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get well statistics' })
  getStats(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.wellsService.getWellStats(orgId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get well by ID' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.wellsService.findOne(id, orgId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update well data' })
  update(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.wellsService.update(id, orgId, body);
  }

  @Delete(':id')
  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete well record' })
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.wellsService.remove(id, orgId);
  }

  @Post(':id/production')
  @ApiOperation({ summary: 'Add production record' })
  addProduction(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.wellsService.addProductionRecord(id, orgId, body);
  }

  @Get(':id/production')
  @ApiOperation({ summary: 'Get production history' })
  getProduction(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.wellsService.getProductionHistory(id, orgId, paginationDto);
  }
}
