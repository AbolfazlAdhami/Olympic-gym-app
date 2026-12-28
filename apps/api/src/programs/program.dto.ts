import { PROGRAM_LIMITS, type MemberProgramInput, type ProgramExerciseInput } from "@gym-app/shared";
import { Type } from "class-transformer";
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsObject, Matches, Max, MaxLength, Min, ValidateNested } from "class-validator";

class ProgramExerciseDto implements ProgramExerciseInput {
  @Matches(/^\d{4}$/)
  exerciseId!: string;

  @IsInt() @Min(1) @Max(PROGRAM_LIMITS.days)
  day!: number;

  @IsInt() @Min(1) @Max(PROGRAM_LIMITS.sets)
  sets!: number;

  @IsInt() @Min(1) @Max(PROGRAM_LIMITS.reps)
  reps!: number;
}

export class ProgramDraftDto implements MemberProgramInput {
  @Matches(/\S/)
  @MaxLength(PROGRAM_LIMITS.title)
  title!: string;

  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(PROGRAM_LIMITS.exercises)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ProgramExerciseDto)
  exercises!: ProgramExerciseDto[];
}
