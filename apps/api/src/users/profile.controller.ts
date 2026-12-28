import { Body, Controller, Get, HttpCode, Put, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { SessionGuard } from "../auth/auth.controller.js";
import { ProfileService } from "./profile.service.js";
import { SaveProfileDto } from "./dto/save-profile.dto.js";
import { SaveWeightDto } from "./dto/save-weight.dto.js";

type ProfileRequest = { user?: { id: string } };

@Controller("users/me/profile")
@UseGuards(SessionGuard)
@ApiTags("Profile")
@ApiBearerAuth()
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  @ApiOperation({ summary: "Get the verified account's profile" })
  @ApiResponse({ status: 200, description: "Profile or null when not completed" })
  @ApiResponse({ status: 401, description: "Phone has not been verified" })
  get(@Req() request: ProfileRequest) {
    if (!request.user) throw new UnauthorizedException();
    return this.profile.get(request.user.id);
  }

  @Put()
  @ApiOperation({ summary: "Create or update the verified account's profile" })
  @ApiBody({ type: SaveProfileDto })
  @ApiResponse({ status: 200, description: "Saved profile" })
  save(@Req() request: ProfileRequest, @Body() body: SaveProfileDto) {
    if (!request.user) throw new UnauthorizedException();
    return this.profile.save(request.user.id, body);
  }

  @Get("weight")
  @ApiOperation({ summary: "Read current weight and the 30 latest daily entries" })
  weightProgress(@Req() request: ProfileRequest) {
    if (!request.user) throw new UnauthorizedException();
    return this.profile.getWeightProgress(request.user.id);
  }

  @Put("weight")
  @HttpCode(204)
  @ApiOperation({ summary: "Record or correct today's weight and update the current profile weight" })
  saveWeight(@Req() request: ProfileRequest, @Body() body: SaveWeightDto) {
    if (!request.user) throw new UnauthorizedException();
    return this.profile.saveWeight(request.user.id, body.weightKg);
  }
}
