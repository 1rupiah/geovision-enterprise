import { Controller, Get, Post, Delete, Param, Query, UseGuards, ParseUUIDPipe, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Files')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get() @ApiOperation({ summary: 'List uploaded files' })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto, @Query('projectId') projectId?: string) {
    return this.filesService.findAll(orgId, dto, projectId);
  }

  @Post() @ApiOperation({ summary: 'Register uploaded file' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @CurrentUser('sub') userId: string, @Body() body: Record<string, unknown>) {
    return this.filesService.create(orgId, userId, body);
  }

  @Delete(':id') @ApiOperation({ summary: 'Delete file' })
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.filesService.remove(id, orgId);
  }
}
