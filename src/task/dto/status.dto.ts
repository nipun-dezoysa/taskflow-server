import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class StatusDto {
  @ApiProperty({ example: 'IN_PROGRESS', type: String, required: true })
  @IsEnum(TaskStatus, { message: 'Status must be a valid task status' })
  @IsNotEmpty()
  status: TaskStatus;
}
