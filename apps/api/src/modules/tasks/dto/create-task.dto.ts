import { 
  IsString, 
  IsOptional, 
  IsEnum, 
  IsDateString, 
  MinLength, 
  IsBoolean, 
  IsUUID 
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskType, TaskPriority } from '@prisma/client';

export class CreateTaskDto {
  @ApiProperty({ description: 'The title of the task', minLength: 3 })
  @IsString()
  @MinLength(3)
  title: string;

  @ApiPropertyOptional({ description: 'Detailed description of the task' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: TaskType, description: 'The type of task' })
  @IsEnum(TaskType)
  taskType: TaskType;

  @ApiPropertyOptional({ description: 'The source module that generated this task' })
  @IsOptional()
  @IsString()
  sourceModule?: string;

  @ApiPropertyOptional({ description: 'The source record ID this task is linked to' })
  @IsOptional()
  @IsString()
  sourceRecordId?: string;

  @ApiProperty({ description: 'The Person ID assigned to the task' })
  @IsUUID()
  assignedToPersonId: string;

  @ApiPropertyOptional({ description: 'The Person ID who assigned the task' })
  @IsOptional()
  @IsUUID()
  assignedByPersonId?: string;

  @ApiPropertyOptional({ description: 'Due date for the task' })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ enum: TaskPriority, description: 'Priority level' })
  @IsEnum(TaskPriority)
  priority: TaskPriority;

  @ApiPropertyOptional({ description: 'Department ID associated with the task' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Team ID associated with the task' })
  @IsOptional()
  @IsUUID()
  teamId?: string;

  @ApiPropertyOptional({ description: 'Site ID associated with the task' })
  @IsOptional()
  @IsUUID()
  siteId?: string;

  @ApiPropertyOptional({ description: 'Whether the task requires approval upon completion' })
  @IsOptional()
  @IsBoolean()
  approvalRequired?: boolean;
}
