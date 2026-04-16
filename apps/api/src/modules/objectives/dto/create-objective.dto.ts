import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsDateString, 
  IsEnum, 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsString, 
  MaxLength, 
  IsUUID,
  Min,
  Max
} from 'class-validator';
import { 
  ObjectiveType, 
  LevelType, 
  Priority, 
  ReviewFrequency 
} from '@prisma/client';

export class CreateObjectiveDto {
  @ApiProperty({ example: 'Digital Transformation 2026' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ example: 'Strategy to digitize core business processes.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ObjectiveType })
  @IsEnum(ObjectiveType)
  objectiveType: ObjectiveType;

  @ApiProperty({ enum: LevelType })
  @IsEnum(LevelType)
  levelType: LevelType;

  @ApiProperty({ example: 'person-uuid' })
  @IsUUID()
  @IsNotEmpty()
  ownerPersonId: string;

  @ApiPropertyOptional({ example: 'sponsor-uuid' })
  @IsUUID()
  @IsOptional()
  sponsorPersonId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  parentObjectiveId?: string;

  @ApiProperty({ example: '2026-01-01T00:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({ example: '2026-12-31T00:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @ApiPropertyOptional({ enum: Priority, default: Priority.MEDIUM })
  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority = Priority.MEDIUM;

  @ApiPropertyOptional({ example: 1.0 })
  @IsNumber()
  @IsOptional()
  weight?: number;

  @ApiPropertyOptional({ enum: ReviewFrequency })
  @IsEnum(ReviewFrequency)
  @IsOptional()
  reviewFrequency?: ReviewFrequency;

  @ApiPropertyOptional({ example: '100% cloud migration, 50% paperless.' })
  @IsString()
  @IsOptional()
  successCriteria?: string;

  // Organizational links
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  businessUnitId?: string;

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
}
