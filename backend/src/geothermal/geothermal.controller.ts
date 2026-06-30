import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GeothermalService } from './geothermal.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Geothermal')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/geothermal-sites')
export class GeothermalController {
  constructor(private readonly geothermalService: GeothermalService) {}

  @Post() @ApiOperation({ summary: 'Create geothermal site' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown>) {
    return this.geothermalService.create(orgId, body);
  }

  @Get() @ApiOperation({ summary: 'List geothermal sites' })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto) {
    return this.geothermalService.findAll(orgId, dto);
  }

  @Get(':id') @ApiOperation({ summary: 'Get geothermal site' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.geothermalService.findOne(id, orgId);
  }

  @Patch(':id') @ApiOperation({ summary: 'Update geothermal site' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.geothermalService.update(id, orgId, body);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.geothermalService.remove(id, orgId);
  }
}
