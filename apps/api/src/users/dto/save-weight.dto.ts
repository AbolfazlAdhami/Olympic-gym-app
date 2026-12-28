import { PROFILE_WEIGHT_KG } from "@gym-app/shared";
import { IsInt, Max, Min } from "class-validator";

export class SaveWeightDto {
  @IsInt()
  @Min(PROFILE_WEIGHT_KG.min)
  @Max(PROFILE_WEIGHT_KG.max)
  weightKg!: number;
}
