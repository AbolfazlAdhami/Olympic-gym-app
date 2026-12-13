import { Module } from "@nestjs/common";
import { UsersModule } from "../users/users.module.js";
import { AuthController, SessionGuard, UsersController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { PhoneVerificationService } from "./phone-verification.service.js";

@Module({ imports: [UsersModule], controllers: [AuthController, UsersController], providers: [AuthService, PhoneVerificationService, SessionGuard], exports: [SessionGuard] })
export class AuthModule {}
