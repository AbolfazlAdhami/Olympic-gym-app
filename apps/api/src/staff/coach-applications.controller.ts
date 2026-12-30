import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { SessionGuard } from "../auth/session.guard.js";
import type { PublicUser } from "../users/user.model.js";
import { CoachApplicationsService } from "./coach-applications.service.js";
import { CoachApplicationDetailsDto, CoachSignupDto } from "./dto/coach-application.dto.js";
import { StaffPaginationDto } from "./staff.dto.js";
import { StaffService } from "./staff.service.js";

@Controller("staff/coach-applications")
@ApiTags("Coach applications")
export class CoachApplicationsController {
  constructor(private readonly applications: CoachApplicationsService, private readonly staff: StaffService) {}

  @Post()
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: "Create a pending coach account with optional application details" })
  register(@Body() input: CoachSignupDto) {
    return this.applications.register(input);
  }

  @Get("me")
  @UseGuards(SessionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Read the authenticated coach's application and approval status" })
  readOwn(@CurrentUser() user: PublicUser) {
    return this.applications.readOwn(user.id);
  }

  @Put("me")
  @HttpCode(204)
  @UseGuards(SessionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Complete or update the authenticated coach's pending application" })
  saveOwn(@CurrentUser() user: PublicUser, @Body() details: CoachApplicationDetailsDto) {
    return this.applications.saveOwn(user.id, details);
  }

  @Get()
  @UseGuards(SessionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List pending applications and their details for admin review" })
  async list(@CurrentUser() user: PublicUser, @Query() query: StaffPaginationDto) {
    const { role } = await this.staff.member(user.id);
    return this.applications.list(role, query);
  }

  @Post(":id/approve")
  @HttpCode(204)
  @UseGuards(SessionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Approve a complete pending application as an administrator" })
  @ApiResponse({ status: 409, description: "The application is missing coach details" })
  async approve(@CurrentUser() user: PublicUser, @Param("id", new ParseUUIDPipe()) id: string) {
    const { role } = await this.staff.member(user.id);
    await this.applications.approve(role, id);
  }
}
