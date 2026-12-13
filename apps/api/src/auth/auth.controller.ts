import { BadRequestException, Body, Controller, Get, HttpCode, Post, Req, UnauthorizedException, UseGuards, type CanActivate, type ExecutionContext, Injectable } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service.js";
import type { PublicUser } from "../users/user.model.js";
import { PhoneVerificationService } from "./phone-verification.service.js";

type AuthRequest = { headers: { authorization?: string }; user?: PublicUser };

function bearer(header: string | undefined): string {
  if (!header || !/^Bearer [A-Za-z0-9_-]{43}$/.test(header)) throw new UnauthorizedException();
  return header.slice(7);
}

function credentials(body: unknown): { phone: unknown; password: unknown } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw new BadRequestException("Invalid credentials");
  const record = body as Record<string, unknown>;
  return { phone: record.phone, password: record.password };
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

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly verification: PhoneVerificationService,
  ) {}

  @Post("signup")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  signup(@Body() body: unknown) {
    const { phone, password } = credentials(body);
    return this.auth.signup(phone, password);
  }

  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  login(@Body() body: unknown) {
    const { phone, password } = credentials(body);
    return this.auth.login(phone, password);
  }

  @Post("refresh")
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  refresh(@Body() body: unknown) {
    if (typeof body !== "object" || body === null || Array.isArray(body)) throw new BadRequestException();
    return this.auth.refresh((body as Record<string, unknown>).refreshToken);
  }

  @Post("logout")
  @HttpCode(204)
  logout(@Body() body: unknown) {
    if (typeof body !== "object" || body === null || Array.isArray(body)) throw new BadRequestException();
    return this.auth.logout((body as Record<string, unknown>).refreshToken);
  }

  @Post("verification/request")
  @HttpCode(200)
  @UseGuards(SessionGuard)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  requestVerification(@Req() request: AuthRequest) {
    if (!request.user) throw new UnauthorizedException();
    return this.verification.request(request.user.id);
  }

  @Post("verification/confirm")
  @HttpCode(200)
  @UseGuards(SessionGuard)
  @Throttle({ default: { limit: 6, ttl: 60_000 } })
  confirmVerification(@Req() request: AuthRequest, @Body() body: unknown) {
    if (!request.user) throw new UnauthorizedException();
    if (typeof body !== "object" || body === null || Array.isArray(body)) throw new BadRequestException();
    return this.verification.verify(request.user.id, (body as Record<string, unknown>).code);
  }
}

@Controller("users")
export class UsersController {
  @Get("me")
  @UseGuards(SessionGuard)
  me(@Req() request: AuthRequest): PublicUser {
    if (!request.user) throw new UnauthorizedException();
    return request.user;
  }
}
