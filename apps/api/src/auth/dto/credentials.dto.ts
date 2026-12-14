import { IsString, Length, MaxLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CredentialsDto {
  @ApiProperty({ example: "09123456789", description: "Iranian mobile number; Persian and Arabic digits accepted" })
  @IsString()
  @MaxLength(32)
  phone!: string;

  @ApiProperty({ minLength: 12, maxLength: 128, format: "password" })
  @IsString()
  @Length(12, 128)
  password!: string;
}

export class SignupDto extends CredentialsDto {}

export class LoginDto extends CredentialsDto {}
