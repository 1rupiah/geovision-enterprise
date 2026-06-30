import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PipelinesService } from './pipelines.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PipelineType, PipelineStatus } from '@prisma/client';

@ApiTags('Pipelines')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/pipelines')
export class PipelinesController {
  constructor(private readonly pipelinesService: PipelinesService) {}

  @Post() @ApiOperation({ summary: 'Register pipeline' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown>) {
    return this.pipelinesService.create(orgId, body);
  }

  @Get() @ApiOperation({ summary: 'List pipelines' })
  @ApiQuery({ name: 'type', enum: PipelineType, required: false })
  @ApiQuery({ name: 'status', enum: PipelineStatus, required: false })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto, @Query('type') type?: PipelineType, @Query('status') status?: PipelineStatus) {
    return this.pipelinesService.findAll(orgId, dto, { type, status });
  }

  @Get('stats') @ApiOperation({ summary: 'Pipeline statistics' })
  getStats(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.pipelinesService.getPipelineStats(orgId);
  }

  @Get(':id') @ApiOperation({ summary: 'Get pipeline by ID' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.pipelinesService.findOne(id, orgId);
  }

  @Patch(':id') @ApiOperation({ summary: 'Update pipeline' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.pipelinesService.update(id, orgId, body);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.pipelinesService.remove(id, orgId);
  }

  @Post(':id/segments') @ApiOperation({ summary: 'Add pipeline segment' })
  addSegment(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.pipelinesService.addSegment(id, orgId, body);
  }
}
