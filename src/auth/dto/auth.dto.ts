import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MinLength } from 'class-validator';

export class AuthPayloadDto {
  @ApiProperty({ example: 'test@example.com', type: String, required: true })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!', type: String, required: true })
  @MinLength(6)
  password: string;
}
