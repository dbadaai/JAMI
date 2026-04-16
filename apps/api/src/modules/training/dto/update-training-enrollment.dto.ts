import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateTrainingEnrollmentDto } from './create-training-enrollment.dto';
import { Type } from 'class-transformer';
import { IsNumber, IsString, IsDate, IsOptional, MaxLength, Min, Max } from 'class-validator';

export class UpdateTrainingEnrollmentDto extends PartialType(CreateTrainingEnrollmentDto) {
  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  score?: number;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(100)
  @IsOptional()
  certificateReference?: string;

  @ApiPropertyOptional()
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  certificateIssueDate?: Date;

  @ApiPropertyOptional()
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  certificateExpiryDate?: Date;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(1000)
  @IsOptional()
  evaluationNote?: string;
}
