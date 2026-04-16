import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class LinkObjectiveKpiDto {
  @ApiProperty({ example: 'kpi-uuid' })
  @IsUUID()
  @IsNotEmpty()
  kpiId: string;
}

export class LinkObjectiveTaskDto {
  @ApiProperty({ example: 'task-uuid' })
  @IsUUID()
  @IsNotEmpty()
  taskId: string;
}
