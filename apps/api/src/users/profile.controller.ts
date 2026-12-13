import { Body, Controller, Get, Put, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/auth.controller.js";
import { ProfileService } from "./profile.service.js";
import { SaveProfileDto } from "./dto/save-profile.dto.js";

type ProfileRequest = { user?: { id: string } };

@Controller("users/me/profile")
@UseGuards(SessionGuard)
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  get(@Req() request: ProfileRequest) {
    if (!request.user) throw new UnauthorizedException();
    return this.profile.get(request.user.id);
  }

  @Put()
  save(@Req() request: ProfileRequest, @Body() body: SaveProfileDto) {
    if (!request.user) throw new UnauthorizedException();
    return this.profile.save(request.user.id, body);
  }
}
