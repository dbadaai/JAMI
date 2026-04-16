import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID, IsEnum, IsDate, IsOptional, MaxLength } from 'class-validator';
import { AttendanceStatus, CompletionStatus } from '@prisma/client';

export class CreateTrainingEnrollmentDto {
  @ApiProperty()
  @IsUUID()
  trainingProgramId: string;

  @ApiProperty()
  @IsUUID()
  personId: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  assignedByPersonId?: string;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  enrollmentDate: Date;

  @ApiPropertyOptional()
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  dueDate?: Date;

  @ApiPropertyOptional({ enum: AttendanceStatus })
  @IsEnum(AttendanceStatus)
  @IsOptional()
  attendanceStatus?: AttendanceStatus;

  @ApiPropertyOptional({ enum: CompletionStatus })
  @IsEnum(CompletionStatus)
  @IsOptional()
  completionStatus?: CompletionStatus;
}
