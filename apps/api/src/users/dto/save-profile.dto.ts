import { TrainingExperience, TrainingGoal } from "../../generated/prisma/client.js";
import { IsEnum, IsInt, IsString, Length, Max, Min } from "class-validator";

export class SaveProfileDto {
  @IsString()
  @Length(2, 60)
  name!: string;

  @IsInt()
  @Min(16)
  @Max(100)
  age!: number;

  @IsInt()
  @Min(100)
  @Max(250)
  heightCm!: number;

  @IsEnum(TrainingExperience)
  experience!: TrainingExperience;

  @IsEnum(TrainingGoal)
  goal!: TrainingGoal;
}
