import { Type } from "class-transformer";
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateNested } from "class-validator";
import { CredentialsDto } from "../auth/dto/credentials.dto.js";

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

class ProgramExerciseDto {
  @Matches(/^\d{4}$/)
  exerciseId!: string;

  @IsInt() @Min(1) @Max(7)
  day!: number;

  @IsInt() @Min(1) @Max(20)
  sets!: number;

  @IsInt() @Min(1) @Max(100)
  reps!: number;
}

export class CreateStaffProgramDto {
  @Matches(/\S/)
  @MaxLength(100)
  title!: string;

  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(70)
  @ValidateNested({ each: true })
  @Type(() => ProgramExerciseDto)
  exercises!: ProgramExerciseDto[];
}
