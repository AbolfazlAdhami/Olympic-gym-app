import { IsOptional, IsString, Matches, MaxLength } from "class-validator";
import { CredentialsDto } from "../auth/dto/credentials.dto.js";
import { ProgramDraftDto } from "../programs/program.dto.js";

export class StaffSignupDto extends CredentialsDto {
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  inviteCode!: string;
}

export class StaffProgramSearchDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
}

export class CreateStaffProgramDto extends ProgramDraftDto {}
