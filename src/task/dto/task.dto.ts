import {
  IsString,
  IsOptional,
  IsInt,
  IsDateString,
  MinLength,
} from 'class-validator';

export class TaskDto {
  @IsString()
  title: string;

  @IsString()
  description?: string;

  @IsInt()
  assigneeId: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsInt()
  priority: number;
}
