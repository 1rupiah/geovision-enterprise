import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SurveysService } from './surveys.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';
import { SurveyType, SurveyStatus } from '@prisma/client';

@ApiTags('Surveys')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/surveys')
export class SurveysController {
  constructor(private readonly surveysService: SurveysService) {}

  @Post() @ApiOperation({ summary: 'Create a survey' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown> & { projectId: string }) {
    return this.surveysService.create(body.projectId, body);
  }

  @Get() @ApiOperation({ summary: 'List surveys' })
  @ApiQuery({ name: 'status', enum: SurveyStatus, required: false })
  @ApiQuery({ name: 'type', enum: SurveyType, required: false })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto, @Query('status') status?: SurveyStatus, @Query('type') type?: SurveyType, @Query('projectId') projectId?: string) {
    return this.surveysService.findAll(orgId, dto, { status, type, projectId });
  }

  @Get(':id') @ApiOperation({ summary: 'Get survey' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.surveysService.findOne(id, orgId);
  }

  @Patch(':id') @ApiOperation({ summary: 'Update survey' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.surveysService.update(id, orgId, body);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.surveysService.remove(id, orgId);
  }

  @Post(':id/observations') @ApiOperation({ summary: 'Add field observation' })
  addObservation(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.surveysService.addObservation(id, orgId, body);
  }

  @Get(':id/observations') @ApiOperation({ summary: 'Get survey observations' })
  getObservations(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Query() dto: PaginationDto) {
    return this.surveysService.getObservations(id, orgId, dto);
  }
}
