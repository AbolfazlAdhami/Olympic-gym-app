import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { SessionGuard } from "../auth/auth.controller.js";
import { LoginDto, SignupDto } from "../auth/dto/credentials.dto.js";
import { CoachStudentDto, CreateStaffProgramDto, StaffPaginationDto, StaffProgramSearchDto, StaffSignupDto } from "./staff.dto.js";
import { StaffService } from "./staff.service.js";

type SessionRequest = { user?: { id: string } };

function userId(request: SessionRequest) {
  if (!request.user) throw new UnauthorizedException();
  return request.user.id;
}

@Controller("staff")
export class StaffController {
  constructor(private readonly staff: StaffService) {}

  @Post("signup")
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  signup(@Body() input: StaffSignupDto) {
    return this.staff.signup(input);
  }

  @Post("coach-applications")
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  registerCoach(@Body() input: SignupDto) {
    return this.staff.registerCoach(input.phone, input.password);
  }

  @Get("coach-applications")
  @UseGuards(SessionGuard)
  async coachApplications(@Req() request: SessionRequest, @Query() query: StaffPaginationDto) {
    return this.staff.listCoachApplications(await this.staff.member(userId(request)), query);
  }

  @Post("coach-applications/:id/approve")
  @HttpCode(204)
  @UseGuards(SessionGuard)
  async approveCoach(@Req() request: SessionRequest, @Param("id", new ParseUUIDPipe()) id: string) {
    await this.staff.approveCoach(await this.staff.member(userId(request)), id);
  }

  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  login(@Body() input: LoginDto) {
    return this.staff.login(input.phone, input.password);
  }

  @Get("me")
  @UseGuards(SessionGuard)
  async me(@Req() request: SessionRequest) {
    const { role } = await this.staff.member(userId(request));
    return { role };
  }

  @Get("users")
  @UseGuards(SessionGuard)
  async users(@Req() request: SessionRequest, @Query() query: StaffPaginationDto) {
    return this.staff.listAccounts(await this.staff.member(userId(request)), query);
  }

  @Get("coaches")
  @UseGuards(SessionGuard)
  async coaches(@Req() request: SessionRequest, @Query() query: StaffPaginationDto) {
    return this.staff.listAccounts(await this.staff.member(userId(request)), query, true);
  }

  @Get("students")
  @UseGuards(SessionGuard)
  async students(@Req() request: SessionRequest, @Query() query: StaffPaginationDto) {
    return this.staff.listStudents(await this.staff.member(userId(request)), query);
  }

  @Post("coach-students")
  @HttpCode(204)
  @UseGuards(SessionGuard)
  async setCoachStudent(@Req() request: SessionRequest, @Body() input: CoachStudentDto) {
    await this.staff.setCoachStudent(await this.staff.member(userId(request)), input);
  }

  @Get("programs")
  @UseGuards(SessionGuard)
  async list(@Req() request: SessionRequest, @Query() query: StaffProgramSearchDto) {
    return this.staff.listPrograms(await this.staff.member(userId(request)), query);
  }

  @Get("programs/:id")
  @UseGuards(SessionGuard)
  async read(@Req() request: SessionRequest, @Param("id", new ParseUUIDPipe()) id: string) {
    return this.staff.readProgram(await this.staff.member(userId(request)), id);
  }

  @Post("programs")
  @UseGuards(SessionGuard)
  async create(@Req() request: SessionRequest, @Body() input: CreateStaffProgramDto) {
    const member = await this.staff.member(userId(request));
    return this.staff.createProgram(member.userId, input);
  }
}
