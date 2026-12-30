import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { CoachApplicationsController } from "./coach-applications.controller.js";
import { CoachApplicationsService } from "./coach-applications.service.js";
import { StaffController } from "./staff.controller.js";
import { StaffService } from "./staff.service.js";

@Module({
  imports: [AuthModule, CatalogModule],
  controllers: [StaffController, CoachApplicationsController],
  providers: [StaffService, CoachApplicationsService],
})
export class StaffModule {}
