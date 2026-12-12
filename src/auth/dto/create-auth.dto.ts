import { IsEmail, IsString, MinLength } from "class-validator";

export class CreateAuthDto {
  @IsString()
  @MinLength(3)
  username: string;

  @IsEmail()
  @MinLength(12)
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class VerifyAuthDto {
  @IsEmail()
  @MinLength(12)
  email: string;

  @IsString()
  otp: string;
}

export class LoginAuthDto {
  @IsEmail()
  @MinLength(12)
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
