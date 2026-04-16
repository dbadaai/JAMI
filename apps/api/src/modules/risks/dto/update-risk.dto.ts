import { PartialType } from '@nestjs/swagger';
import { CreateRiskDto } from './create-risk.dto';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { EscalationLevel } from '@prisma/client';

export class UpdateRiskDto extends PartialType(CreateRiskDto) {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  existingControls?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  treatmentPlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  targetDate?: Date;

  @ApiPropertyOptional({ enum: EscalationLevel })
  @IsEnum(EscalationLevel)
  @IsOptional()
  escalationLevel?: EscalationLevel;
}
