import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Admin')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats') @ApiOperation({ summary: 'System-wide statistics' })
  getSystemStats() { return this.adminService.getSystemStats(); }

  @Get('organizations') @ApiOperation({ summary: 'List all organizations' })
  listOrganizations(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.adminService.listOrganizations(Number(page) || 1, Number(limit) || 20);
  }

  @Patch('organizations/:id/suspend') @ApiOperation({ summary: 'Suspend organization' })
  suspend(@Param('id', ParseUUIDPipe) id: string) { return this.adminService.suspendOrganization(id); }

  @Patch('organizations/:id/activate') @ApiOperation({ summary: 'Activate organization' })
  activate(@Param('id', ParseUUIDPipe) id: string) { return this.adminService.activateOrganization(id); }

  @Get('settings') @ApiOperation({ summary: 'Get system settings' })
  getSettings() { return this.adminService.getSystemSettings(); }

  @Patch('settings/:key') @ApiOperation({ summary: 'Update system setting' })
  updateSetting(@Param('key') key: string, @Body() body: { value: unknown }, @CurrentUser('sub') userId: string) {
    return this.adminService.updateSystemSetting(key, body.value, userId);
  }
}
