import { ApiProperty } from '@nestjs/swagger';
import { UserStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class UserStatusDto {
  @ApiProperty({
    example: 'ACTIVE',
    enum: UserStatus,
    description: 'User status',
  })
  @IsEnum(UserStatus, { message: 'Status must be a valid user status' })
  @IsNotEmpty()
  status: UserStatus;
}
