import { Body, Controller, Get, HttpCode, Post, Req, UnauthorizedException, UseGuards, type CanActivate, type ExecutionContext, Injectable } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service.js";
import type { PublicUser } from "../users/user.model.js";
import { PhoneVerificationService } from "./phone-verification.service.js";
import { SignupDto, LoginDto } from "./dto/credentials.dto.js";
import { RefreshTokenDto } from "./dto/refresh-token.dto.js";
import { ConfirmPhoneDto } from "./dto/confirm-phone.dto.js";

type AuthRequest = { headers: { authorization?: string }; user?: PublicUser };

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

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly verification: PhoneVerificationService,
  ) {}

  @Post("signup")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  signup(@Body() body: SignupDto) {
    return this.auth.signup(body.phone, body.password);
  }

  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  login(@Body() body: LoginDto) {
    return this.auth.login(body.phone, body.password);
  }

  @Post("refresh")
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  refresh(@Body() body: RefreshTokenDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Post("logout")
  @HttpCode(204)
  logout(@Body() body: RefreshTokenDto) {
    return this.auth.logout(body.refreshToken);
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
  confirmVerification(@Req() request: AuthRequest, @Body() body: ConfirmPhoneDto) {
    if (!request.user) throw new UnauthorizedException();
    return this.verification.verify(request.user.id, body.code);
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
