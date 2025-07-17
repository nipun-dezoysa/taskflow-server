import { IsDateString, IsInt } from 'class-validator';

export class DeadlineDto {
  @IsDateString()
  dueDate: string;
}
