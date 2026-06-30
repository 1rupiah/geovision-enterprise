import { Controller, Get, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, AuditAction } from '@prisma/client';

@ApiTags('Audit')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
@Controller('organizations/:orgId/audit-logs')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get() @ApiOperation({ summary: 'Get audit log trail' })
  @ApiQuery({ name: 'action', enum: AuditAction, required: false })
  @ApiQuery({ name: 'entityType', required: false })
  @ApiQuery({ name: 'userId', required: false })
  findAll(@Param('orgId', ParseUUIDPipe) orgId: string, @Query() dto: PaginationDto, @Query('action') action?: AuditAction, @Query('entityType') entityType?: string, @Query('userId') userId?: string) {
    return this.auditService.findAll(orgId, dto, { action, entityType, userId });
  }
}
