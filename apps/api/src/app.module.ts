import { Module } from "@nestjs/common";
import { CatalogModule } from "./catalog/catalog.module.js";
import { PrismaModule } from "./lib/prisma.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { HealthModule } from "./health/health.module.js";
import { ProfileModule } from "./users/profile.module.js";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { StaffModule } from "./staff/staff.module.js";
import { MemberProgramModule } from "./programs/member-program.module.js";

@Module({
  imports: [PrismaModule, HealthModule, CatalogModule, AuthModule, ProfileModule, StaffModule, MemberProgramModule, ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }])],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
