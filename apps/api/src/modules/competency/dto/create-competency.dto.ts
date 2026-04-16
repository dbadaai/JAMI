import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, MaxLength } from 'class-validator';
import { CompetencyType, EvidenceType, CompetencyStatus } from '@prisma/client';

export class CreateCompetencyDto {
  @ApiProperty()
  @IsString()
  @MaxLength(50)
  code: string;

  @ApiProperty()
  @IsString()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  subcategory?: string;

  @ApiProperty({ enum: CompetencyType })
  @IsEnum(CompetencyType)
  competencyType: CompetencyType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  levelFramework?: string;

  @ApiPropertyOptional({ enum: EvidenceType })
  @IsEnum(EvidenceType)
  @IsOptional()
  requiredEvidenceType?: EvidenceType;

  @ApiPropertyOptional({ enum: CompetencyStatus })
  @IsEnum(CompetencyStatus)
  @IsOptional()
  status?: CompetencyStatus;
}
