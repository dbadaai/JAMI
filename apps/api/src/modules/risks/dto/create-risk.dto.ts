import { IsString, IsOptional, IsEnum, IsInt, Min, Max, IsNumber, IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RiskCategory, SourceType } from '@prisma/client';

export class CreateRiskDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: RiskCategory })
  @IsEnum(RiskCategory)
  riskCategory: RiskCategory;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  riskSubcategory?: string;

  @ApiProperty({ enum: SourceType })
  @IsEnum(SourceType)
  sourceType: SourceType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sourceRecordId?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  ownerPersonId: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sponsorPersonId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  businessUnitId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  teamId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  siteId?: string;
}
