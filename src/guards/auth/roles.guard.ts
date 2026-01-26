import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  AccountType,
  AdminRole,
  AuthRequest,
  PermissionObject,
} from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';

// =========================
// Decorators
// =========================

export const Roles = (...roles: AccountType[]) => SetMetadata('roles', roles);

export const RequirePermission = (permission: PermissionObject) =>
  SetMetadata('permission', permission);

// =========================
// Role Guard
// =========================

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<AccountType[]>(
      'roles',
      [context.getHandler(), context.getClass()],
    );

    if (!allowedRoles || allowedRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();

    // Root admin bypass (seeded, non-tamperable role)
    if (req.user?.admin_profile?.role === AdminRole.ROOT_ADMIN) {
      return true;
    }

    if (!allowedRoles.includes(req.user.account_type)) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'You are not allowed to access this resource',
        }),
      );
    }

    return true;
  }
}

// =========================
// Permission Guard
// =========================

@Injectable()
export class UserPermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission =
      this.reflector.getAllAndOverride<PermissionObject>('permission', [
        context.getHandler(),
        context.getClass(),
      ]);

    if (!requiredPermission) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();

    // Root admin bypass (seeded, non-tamperable role)
    if (req.user?.admin_profile?.role === AdminRole.ROOT_ADMIN) {
      return true;
    }

    const hasPermission = req.user.permissions.some((permission) => {
      return (
        permission.module === requiredPermission.module &&
        permission.actions.includes(requiredPermission.action)
      );
    });

    if (!hasPermission) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'You are not allowed to access this resource',
        }),
      );
    }

    return true;
  }
}
