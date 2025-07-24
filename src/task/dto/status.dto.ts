import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';
import { IsString } from 'class-validator';

export class StatusDto {
  @ApiProperty({ example: 'IN_PROGRESS', type: String, required: true })
  @IsString()
  status: TaskStatus;
}
