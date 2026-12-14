import { IsString, Matches } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class ConfirmPhoneDto {
  @ApiProperty({ example: "123456", minLength: 6, maxLength: 6 })
  @IsString()
  @Matches(/^[0-9۰-۹٠-٩]{6}$/)
  code!: string;
}
