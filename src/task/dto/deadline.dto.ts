import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt } from 'class-validator';

export class DeadlineDto {
  @ApiProperty({ example: '2023-12-31', type: String, required: true })
  @IsDateString()
  dueDate: string;
}
