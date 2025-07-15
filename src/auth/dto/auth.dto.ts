import { IsEmail, MinLength } from 'class-validator';

export class AuthPayloadDto {
  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}
