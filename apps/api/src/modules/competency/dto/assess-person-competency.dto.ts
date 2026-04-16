import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsEnum, IsString, IsOptional, MaxLength } from 'class-validator';
import { CompetencyLevel, EvidenceType } from '@prisma/client';

export class AssessPersonCompetencyDto {
  @ApiProperty()
  @IsUUID()
  personId: string;

  @ApiProperty()
  @IsUUID()
  competencyId: string;

  @ApiProperty({ enum: CompetencyLevel })
  @IsEnum(CompetencyLevel)
  assessedLevel: CompetencyLevel;

  @ApiPropertyOptional({ enum: EvidenceType })
  @IsEnum(EvidenceType)
  @IsOptional()
  evidenceType?: EvidenceType;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(1000)
  @IsOptional()
  assessmentNote?: string;
}
