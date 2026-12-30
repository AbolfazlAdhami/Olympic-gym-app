import { Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from "@nestjs/common";
import type { PublicUser } from "../users/user.model.js";
import { AuthService } from "./auth.service.js";

export type AuthRequest = { headers: { authorization?: string }; user?: PublicUser };

function bearer(header: string | undefined): string {
  if (!header || !/^Bearer [A-Za-z0-9_-]{43}$/.test(header)) throw new UnauthorizedException();
  return header.slice(7);
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    request.user = await this.auth.userForAccess(bearer(request.headers.authorization));
    return true;
  }
}
