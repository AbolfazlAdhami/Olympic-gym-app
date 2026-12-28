import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { MemberProgramController } from "./member-program.controller.js";
import { MemberProgramService } from "./member-program.service.js";

@Module({
  imports: [AuthModule, CatalogModule],
  controllers: [MemberProgramController],
  providers: [MemberProgramService],
})
export class MemberProgramModule {}
