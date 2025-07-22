import { TaskStatus } from '@prisma/client';
import { IsInt, IsString } from 'class-validator';

export class StatusDto {
  @IsString()
  status: TaskStatus;
}
