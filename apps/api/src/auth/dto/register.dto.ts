import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  MaxLength
} from "class-validator";

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  name?: string;
}
