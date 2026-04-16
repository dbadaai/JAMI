import { IsOptional, IsEnum, IsString, IsArray } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { RiskCategory, RiskStatus } from '@prisma/client';

export class RiskQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  skip?: number;

  @ApiPropertyOptional()
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ enum: RiskCategory })
  @IsEnum(RiskCategory)
  @IsOptional()
  riskCategory?: RiskCategory;

  @ApiPropertyOptional({ enum: RiskStatus })
  @IsEnum(RiskStatus)
  @IsOptional()
  status?: RiskStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ownerPersonId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  scoreType?: 'inherent' | 'residual'; // mostly for heatmap queries natively
}
