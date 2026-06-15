import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { AuthService } from '../../domain/services/auth.service';

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const bearerUser = this.getAdminFromBearer(request);

    if (bearerUser) {
      (request as Request & { user?: unknown }).user = bearerUser;
      return true;
    }

    throw new UnauthorizedException('Admin authentication required');
  }

  private getAdminFromBearer(request: Request) {
    const authorization = request.header('authorization');

    if (!authorization?.startsWith('Bearer ')) {
      return null;
    }

    try {
      const payload = this.authService.verifyToken(authorization.slice(7));

      if (payload.role !== UserRole.ADMIN) {
        return null;
      }

      return {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };
    } catch {
      return null;
    }
  }
}
