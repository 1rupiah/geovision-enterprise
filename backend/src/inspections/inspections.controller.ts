import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { InspectionsService } from './inspections.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { InspectionType, InspectionStatus } from '@prisma/client';

@ApiTags('Inspections')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/inspections')
export class InspectionsController {
  constructor(private readonly inspectionsService: InspectionsService) {}

  @Post() @ApiOperation({ summary: 'Create an inspection' })
  create(@CurrentUser('sub') userId: string, @Body() body: Record<string, unknown>) {
    return this.inspectionsService.create({ ...body, inspectorId: userId } as any);
  }

  @Get() @ApiOperation({ summary: 'List inspections' })
  @ApiQuery({ name: 'status', enum: InspectionStatus, required: false })
  @ApiQuery({ name: 'type', enum: InspectionType, required: false })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto, @Query('status') status?: InspectionStatus, @Query('type') type?: InspectionType, @Query('projectId') projectId?: string, @Query('assetId') assetId?: string) {
    return this.inspectionsService.findAll(orgId, dto, { status, type, projectId, assetId });
  }

  @Get('stats') @ApiOperation({ summary: 'Inspection statistics' })
  getStats(@Param('orgId', ParseUUIDPipe) orgId: string) {
    return this.inspectionsService.getStats(orgId);
  }

  @Get(':id') @ApiOperation({ summary: 'Get inspection' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.inspectionsService.findOne(id, orgId);
  }

  @Patch(':id') @ApiOperation({ summary: 'Update inspection' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.inspectionsService.update(id, orgId, body);
  }

  @Patch(':id/complete') @ApiOperation({ summary: 'Mark inspection complete' })
  complete(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: { signature?: string }) {
    return this.inspectionsService.complete(id, orgId, body.signature);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.inspectionsService.remove(id, orgId);
  }

  @Post(':id/items') @ApiOperation({ summary: 'Add inspection checklist item' })
  addItem(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.inspectionsService.addItem(id, orgId, body);
  }

  @Patch(':id/items/:itemId') @ApiOperation({ summary: 'Update checklist item result' })
  updateItem(@Param('id', ParseUUIDPipe) id: string, @Param('itemId', ParseUUIDPipe) itemId: string, @Body() body: Record<string, unknown>) {
    return this.inspectionsService.updateItem(id, itemId, body);
  }

  @Post(':id/photos') @ApiOperation({ summary: 'Add photo to inspection' })
  addPhoto(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.inspectionsService.addPhoto(id, orgId, body);
  }
}
