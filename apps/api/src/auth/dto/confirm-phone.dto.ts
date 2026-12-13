import { IsString, Matches } from "class-validator";

export class ConfirmPhoneDto {
  @IsString()
  @Matches(/^[0-9۰-۹٠-٩]{6}$/)
  code!: string;
}
