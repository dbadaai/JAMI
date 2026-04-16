import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsEnum, 
  IsNotEmpty, 
  IsOptional, 
  IsString, 
  IsNumber, 
  MaxLength, 
  IsUUID 
} from 'class-validator';
import { 
  DirectionType, 
  ReportingFrequency, 
  DataSourceType 
} from '@prisma/client';

export class CreateKpiDto {
  @ApiProperty({ example: 'Growth KPI' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @ApiProperty({ example: 'KPI-G-01' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @ApiPropertyOptional({ example: 'Measures annual growth.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'Growth' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ example: '%' })
  @IsString()
  @IsNotEmpty()
  unitOfMeasure: string;

  @ApiProperty({ enum: DirectionType })
  @IsEnum(DirectionType)
  directionType: DirectionType;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @IsNotEmpty()
  targetValue: number;

  @ApiPropertyOptional({ example: 80 })
  @IsNumber()
  @IsOptional()
  warningThreshold?: number;

  @ApiPropertyOptional({ example: 60 })
  @IsNumber()
  @IsOptional()
  criticalThreshold?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsNumber()
  @IsOptional()
  baselineValue?: number;

  @ApiProperty({ example: 'person-uuid' })
  @IsUUID()
  @IsNotEmpty()
  ownerPersonId: string;

  @ApiProperty({ enum: ReportingFrequency })
  @IsEnum(ReportingFrequency)
  reportingFrequency: ReportingFrequency;

  @ApiPropertyOptional({ enum: DataSourceType, default: DataSourceType.MANUAL })
  @IsEnum(DataSourceType)
  @IsOptional()
  dataSourceType?: DataSourceType = DataSourceType.MANUAL;

  @ApiPropertyOptional({ isArray: true, type: String })
  @IsUUID('4', { each: true })
  @IsOptional()
  objectiveIds?: string[];

  // Organizational links (Optional but recommended)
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
