import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RiskReviewStatus } from '@prisma/client';

export class CreateRiskReviewDto {
  @ApiProperty({ enum: RiskReviewStatus })
  @IsEnum(RiskReviewStatus)
  reviewStatus: RiskReviewStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reviewNote?: string;
}
