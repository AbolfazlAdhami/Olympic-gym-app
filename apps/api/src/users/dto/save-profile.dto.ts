import { TrainingExperience, TrainingGoal } from "../../generated/prisma/client.js";
import { IsEnum, IsInt, IsString, Length, Max, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class SaveProfileDto {
  @ApiProperty({ example: "علی" })
  @IsString()
  @Length(2, 60)
  name!: string;

  @ApiProperty({ minimum: 16, maximum: 100, example: 25 })
  @IsInt()
  @Min(16)
  @Max(100)
  age!: number;

  @ApiProperty({ minimum: 100, maximum: 250, example: 178 })
  @IsInt()
  @Min(100)
  @Max(250)
  heightCm!: number;

  @ApiProperty({ enum: TrainingExperience })
  @IsEnum(TrainingExperience)
  experience!: TrainingExperience;

  @ApiProperty({ enum: TrainingGoal })
  @IsEnum(TrainingGoal)
  goal!: TrainingGoal;
}
