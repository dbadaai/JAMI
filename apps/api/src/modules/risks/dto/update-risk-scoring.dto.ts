import { IsInt, Min, Max, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ControlEffectiveness } from '@prisma/client';

export class UpdateRiskScoringDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(5)
  likelihoodScore: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(5)
  impactScore: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  residualLikelihoodScore?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  residualImpactScore?: number;

  @ApiPropertyOptional({ enum: ControlEffectiveness })
  @IsEnum(ControlEffectiveness)
  @IsOptional()
  controlEffectiveness?: ControlEffectiveness;
}
