import { 
  IsString, 
  IsEnum, 
  IsUUID, 
  IsDateString, 
  MinLength 
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskPriority } from '@prisma/client';

export class CreateFeedbackTaskDto {
  @ApiProperty({ description: 'Title for the new task escalted from feedback', minLength: 3 })
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty({ description: 'UUID of the person to assigned to the task' })
  @IsUUID()
  assignedToPersonId: string;

  @ApiProperty({ description: 'Due date for task completion' })
  @IsDateString()
  dueDate: string;

  @ApiProperty({ enum: TaskPriority, description: 'Priority level for the new task' })
  @IsEnum(TaskPriority)
  priority: TaskPriority;
}
