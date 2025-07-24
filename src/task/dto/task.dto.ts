import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsInt,
  IsDateString,
  MinLength,
} from 'class-validator';

export class TaskDto {
  @ApiProperty({ example: 'Task Title', type: String, required: true })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'This is a description of the task.',
    type: String,
    required: false,
  })
  @IsString()
  description?: string;

  @ApiProperty({ example: '12', type: Number, required: true })
  @IsInt()
  assigneeId: number;

  @ApiProperty({ example: '2023-12-31', type: String })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ example: '1', type: Number, required: true })
  @IsInt()
  priority: number;
}
