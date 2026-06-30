import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const roleHierarchy: Record<UserRole, number> = {
      [UserRole.SUPER_ADMIN]: 100,
      [UserRole.ORG_ADMIN]: 80,
      [UserRole.PROJECT_MANAGER]: 60,
      [UserRole.GIS_ANALYST]: 50,
      [UserRole.FIELD_ENGINEER]: 40,
      [UserRole.INSPECTOR]: 30,
      [UserRole.VIEWER]: 10,
    };

    const userRoleLevel = roleHierarchy[user.role as UserRole] || 0;
    const minRequiredLevel = Math.min(...requiredRoles.map((r) => roleHierarchy[r] || 0));

    if (userRoleLevel < minRequiredLevel) {
      throw new ForbiddenException('Insufficient permissions for this operation');
    }

    return true;
  }
}
