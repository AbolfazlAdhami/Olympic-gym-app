import { Body, Controller, ForbiddenException, Get, Put, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SessionGuard } from "../auth/auth.controller.js";
import type { PublicUser } from "../users/user.model.js";
import { MemberProgramService } from "./member-program.service.js";
import { ProgramDraftDto } from "./program.dto.js";

function verifiedMemberId(request: { user?: PublicUser }): string {
  if (!request.user) throw new UnauthorizedException();
  if (!request.user.phoneVerifiedAt) throw new ForbiddenException("Verify phone first");
  return request.user.id;
}

@Controller("users/me/program")
@UseGuards(SessionGuard)
@ApiTags("Member program")
@ApiBearerAuth()
export class MemberProgramController {
  constructor(private readonly programs: MemberProgramService) {}

  @Get()
  @ApiOperation({ summary: "Read the member's saved program or null" })
  get(@Req() request: { user?: PublicUser }) {
    return this.programs.get(verifiedMemberId(request));
  }

  @Put()
  @ApiOperation({ summary: "Create or replace the member's saved program" })
  save(@Req() request: { user?: PublicUser }, @Body() input: ProgramDraftDto) {
    return this.programs.save(verifiedMemberId(request), input);
  }
}
