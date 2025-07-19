import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!' })
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Tony' })
  @IsNotEmpty()
  fname: string;

  @ApiProperty({ example: 'Stark' })
  @IsNotEmpty()
  lname: string;
}
