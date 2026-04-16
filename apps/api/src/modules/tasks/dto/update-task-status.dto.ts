import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';

export class UpdateTaskStatusDto {
  @ApiProperty({ enum: TaskStatus, description: 'The new status for the task' })
  @IsEnum(TaskStatus)
  status: TaskStatus;
}
