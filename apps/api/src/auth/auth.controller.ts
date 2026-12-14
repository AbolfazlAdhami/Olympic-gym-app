import { Body, Controller, Get, HttpCode, Post, Req, UnauthorizedException, UseGuards, type CanActivate, type ExecutionContext, Injectable } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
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
@ApiTags("Authentication")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly verification: PhoneVerificationService,
  ) {}

  @Post("signup")
  @ApiOperation({ summary: "Create an unverified phone and password account" })
  @ApiBody({ type: SignupDto })
  @ApiResponse({ status: 201, description: "Account and access/refresh tokens in the API envelope" })
  @ApiResponse({ status: 409, description: "Phone already registered" })
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  signup(@Body() body: SignupDto) {
    return this.auth.signup(body.phone, body.password);
  }

  @Post("login")
  @ApiOperation({ summary: "Sign in with phone and password" })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: "Account and access/refresh tokens" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  login(@Body() body: LoginDto) {
    return this.auth.login(body.phone, body.password);
  }

  @Post("refresh")
  @ApiOperation({ summary: "Rotate a refresh token" })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 200, description: "New access/refresh token pair" })
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  refresh(@Body() body: RefreshTokenDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Post("logout")
  @ApiOperation({ summary: "Revoke a refresh session" })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 204, description: "Session revoked" })
  @HttpCode(204)
  logout(@Body() body: RefreshTokenDto) {
    return this.auth.logout(body.refreshToken);
  }

  @Post("verification/request")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Print a development-only phone code in the API terminal" })
  @ApiResponse({ status: 200, description: "Verification code lifetime" })
  @ApiResponse({ status: 503, description: "Verification provider unavailable" })
  @HttpCode(200)
  @UseGuards(SessionGuard)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  requestVerification(@Req() request: AuthRequest) {
    if (!request.user) throw new UnauthorizedException();
    return this.verification.request(request.user.id);
  }

  @Post("verification/confirm")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Confirm the phone with the six-digit code" })
  @ApiBody({ type: ConfirmPhoneDto })
  @ApiResponse({ status: 200, description: "Verified account" })
  @HttpCode(200)
  @UseGuards(SessionGuard)
  @Throttle({ default: { limit: 6, ttl: 60_000 } })
  confirmVerification(@Req() request: AuthRequest, @Body() body: ConfirmPhoneDto) {
    if (!request.user) throw new UnauthorizedException();
    return this.verification.verify(request.user.id, body.code);
  }
}

@Controller("users")
@ApiTags("Users")
export class UsersController {
  @Get("me")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get the signed-in account" })
  @ApiResponse({ status: 200, description: "Public account fields" })
  @UseGuards(SessionGuard)
  me(@Req() request: AuthRequest): PublicUser {
    if (!request.user) throw new UnauthorizedException();
    return request.user;
  }
}
