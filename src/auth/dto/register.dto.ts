import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'test@example.com', type: String, required: true })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!', type: String, required: true })
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Tony', type: String, required: true })
  @IsNotEmpty()
  fname: string;

  @ApiProperty({ example: 'Stark', type: String, required: true })
  @IsNotEmpty()
  lname: string;
}
