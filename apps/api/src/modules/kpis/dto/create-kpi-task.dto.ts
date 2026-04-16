import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsDateString, 
  IsEmail, 
  IsEnum, 
  IsNotEmpty, 
  IsOptional, 
  IsString, 
  MaxLength, 
  IsUUID 
} from 'class-validator';
import { TaskPriority } from '@prisma/client';

export class CreateKpiTaskDto {
  @ApiProperty({ example: 'Corrective Action: Growth KPI Off-Target' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ example: 'Variance detected at -15.5%. Need urgent review.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'person-uuid' })
  @IsUUID()
  @IsNotEmpty()
  assignedToPersonId: string;

  @ApiPropertyOptional({ example: '2026-04-15T00:00:00Z' })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiPropertyOptional({ enum: TaskPriority, default: TaskPriority.MEDIUM })
  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority = TaskPriority.MEDIUM;
}
