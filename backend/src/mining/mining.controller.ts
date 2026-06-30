import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MiningService } from './mining.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Mining Sites')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/mining-sites')
export class MiningController {
  constructor(private readonly miningService: MiningService) {}

  @Post() @ApiOperation({ summary: 'Create mining site' })
  create(@Param('orgId', ParseUUIDPipe) orgId: string, @Body() body: Record<string, unknown>) {
    return this.miningService.create(orgId, body);
  }

  @Get() @ApiOperation({ summary: 'List mining sites' })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto) {
    return this.miningService.findAll(orgId, dto);
  }

  @Get(':id') @ApiOperation({ summary: 'Get mining site' })
  findOne(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.miningService.findOne(id, orgId);
  }

  @Patch(':id') @ApiOperation({ summary: 'Update mining site' })
  update(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.miningService.update(id, orgId, body);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.miningService.remove(id, orgId);
  }

  @Post(':id/drillholes') @ApiOperation({ summary: 'Add drillhole' })
  addDrillhole(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.miningService.addDrillhole(id, orgId, body);
  }

  @Get(':id/drillholes') @ApiOperation({ summary: 'List drillholes' })
  getDrillholes(@Param('orgId', ParseUUIDPipe) orgId: string, @Param('id', ParseUUIDPipe) id: string, @Query() dto: PaginationDto) {
    return this.miningService.getDrillholes(id, orgId, dto);
  }
}
