import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Notifications')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('organizations/:orgId/notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get() @ApiOperation({ summary: 'Get user notifications' })
  @ApiQuery({ name: 'unreadOnly', required: false, type: Boolean })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @CurrentUser('sub') userId: string, @Query() dto: PaginationDto, @Query('unreadOnly') unreadOnly?: string) {
    return this.notificationsService.findAll(userId, orgId, dto, unreadOnly === 'true');
  }

  @Get('unread-count') @ApiOperation({ summary: 'Get unread notification count' })
  getUnreadCount(@Param('orgId', ParseUUIDPipe) orgId: string, @CurrentUser('sub') userId: string) {
    return this.notificationsService.getUnreadCount(userId, orgId);
  }

  @Patch(':id/read') @ApiOperation({ summary: 'Mark notification as read' })
  markRead(@Param('id', ParseUUIDPipe) id: string, @CurrentUser('sub') userId: string) {
    return this.notificationsService.markRead(id, userId);
  }

  @Patch('mark-all-read') @ApiOperation({ summary: 'Mark all notifications as read' })
  markAllRead(@Param('orgId', ParseUUIDPipe) orgId: string, @CurrentUser('sub') userId: string) {
    return this.notificationsService.markAllRead(userId, orgId);
  }

  @Delete(':id') @ApiOperation({ summary: 'Delete notification' })
  remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser('sub') userId: string) {
    return this.notificationsService.remove(id, userId);
  }
}
