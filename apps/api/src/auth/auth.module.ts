import { Module } from "@nestjs/common";
import { UsersModule } from "../users/users.module.js";
import { AuthController, UsersController } from "./auth.controller.js";
import { SessionGuard } from "./session.guard.js";
import { AuthService } from "./auth.service.js";
import { PhoneVerificationService } from "./phone-verification.service.js";

@Module({ imports: [UsersModule], controllers: [AuthController, UsersController], providers: [AuthService, PhoneVerificationService, SessionGuard], exports: [AuthService, SessionGuard] })
export class AuthModule {}
