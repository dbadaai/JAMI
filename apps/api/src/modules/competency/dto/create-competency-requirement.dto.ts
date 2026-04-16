import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsEnum, IsBoolean, IsString, IsOptional, ValidateIf } from 'class-validator';
import { CompetencyLevel } from '@prisma/client';

export class CreateCompetencyRequirementDto {
  @ApiProperty()
  @IsUUID()
  competencyId: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  roleId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  teamId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  siteId?: string;

  @ApiProperty({ enum: CompetencyLevel })
  @IsEnum(CompetencyLevel)
  requiredLevel: CompetencyLevel;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  mandatoryFlag?: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reviewFrequency?: string;
}
