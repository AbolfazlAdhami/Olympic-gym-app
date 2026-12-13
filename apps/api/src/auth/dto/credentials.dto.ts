import { IsString, Length, MaxLength } from "class-validator";

export class CredentialsDto {
  @IsString()
  @MaxLength(32)
  phone!: string;

  @IsString()
  @Length(12, 128)
  password!: string;
}

export class SignupDto extends CredentialsDto {}

export class LoginDto extends CredentialsDto {}
