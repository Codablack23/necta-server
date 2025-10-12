import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { AuthService } from 'src/auth/auth.services.ts';
import { SensitiveActionType } from 'src/entities/sensitive_token.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { AuthRequest } from 'src/types';

@Injectable()
export class SensitiveActionGuard implements CanActivate {
  constructor(private tokenService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: AuthRequest = context.switchToHttp().getRequest();
    const user = request.user;

    // Expect token and action to be sent in headers
    const token = request.headers['x-sensitive-token'] as string;
    const action = request.headers['x-sensitive-action'] as SensitiveActionType;

    if (!token || !action) {
      throw new ForbiddenException(
        ResponseProvider.getSuccessResponse({
          message: 'This action requires verification',
        }),
      );
    }

    // Validate token
    await this.tokenService.validateSensitiveToken(user.id, token, action);

    return true; // guard passes
  }
}
