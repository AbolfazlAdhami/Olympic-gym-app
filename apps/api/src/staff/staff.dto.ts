import { Transform, type TransformFnParams } from "class-transformer";
import { IsBoolean, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { CredentialsDto } from "../auth/dto/credentials.dto.js";
import { ProgramDraftDto } from "../programs/program.dto.js";

export class StaffSignupDto extends CredentialsDto {
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  inviteCode!: string;
}

export class StaffPaginationDto {
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 100_000, default: 0 })
  @Transform(parsePaginationInteger)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000)
  offset?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 50, default: 50 })
  @Transform(parsePaginationInteger)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

export class StaffProgramSearchDto extends StaffPaginationDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
}

export class CoachStudentDto {
  @IsString()
  @MaxLength(32)
  coachPhone!: string;

  @IsString()
  @MaxLength(32)
  studentPhone!: string;

  @IsBoolean()
  assigned!: boolean;
}

function parsePaginationInteger({ value }: TransformFnParams): unknown {
  return typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value) ? Number(value) : value;
}

export class CreateStaffProgramDto extends ProgramDraftDto {}
