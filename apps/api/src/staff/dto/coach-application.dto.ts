import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type, type TransformFnParams } from "class-transformer";
import { IsEnum, IsInt, IsObject, IsOptional, IsString, Length, Max, Min, ValidateIf, ValidateNested } from "class-validator";
import { SignupDto } from "../../auth/dto/credentials.dto.js";
import { CoachingMode } from "../../generated/prisma/client.js";

const trim = ({ value }: TransformFnParams): unknown => typeof value === "string" ? value.trim() : value;

export class CoachApplicationDetailsDto {
  @ApiProperty({ minLength: 2, maxLength: 100 })
  @Transform(trim)
  @IsString()
  @Length(2, 100)
  fullName!: string;

  @ApiProperty({ minLength: 2, maxLength: 80 })
  @Transform(trim)
  @IsString()
  @Length(2, 80)
  city!: string;

  @ApiProperty({ enum: CoachingMode })
  @IsEnum(CoachingMode)
  coachingMode!: CoachingMode;

  @ApiProperty({ minLength: 2, maxLength: 120 })
  @Transform(trim)
  @IsString()
  @Length(2, 120)
  specialty!: string;

  @ApiProperty({ minimum: 0, maximum: 60 })
  @IsInt()
  @Min(0)
  @Max(60)
  experienceYears!: number;

  @ApiProperty({ minLength: 2, maxLength: 600 })
  @Transform(trim)
  @IsString()
  @Length(2, 600)
  bio!: string;

  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 200, description: "Self-reported certificate title, issuer, or reference" })
  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(2, 200)
  certificate?: string | null;
}

export class CoachSignupDto extends SignupDto {
  @ApiPropertyOptional({ type: CoachApplicationDetailsDto })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => CoachApplicationDetailsDto)
  details?: CoachApplicationDetailsDto;
}
