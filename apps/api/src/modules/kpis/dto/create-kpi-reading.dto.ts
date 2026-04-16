import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsDateString, 
  IsEnum, 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsString, 
  MaxLength, 
  IsUUID 
} from 'class-validator';
import { PeriodType } from '@prisma/client';

export class CreateKpiReadingDto {
  @ApiProperty({ example: '2026-04-01T00:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  readingDate: string;

  @ApiProperty({ enum: PeriodType })
  @IsEnum(PeriodType)
  @IsNotEmpty()
  periodType: PeriodType;

  @ApiProperty({ example: 'April 2026' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  periodLabel: string;

  @ApiProperty({ example: 85.5 })
  @IsNumber()
  @IsNotEmpty()
  actualValue: number;

  @ApiPropertyOptional({ example: 'Metric collected from Q2 report.' })
  @IsString()
  @IsOptional()
  commentary?: string;

  @ApiPropertyOptional({ example: 'https://storage.jami.com/evidence/q2.pdf' })
  @IsString()
  @IsOptional()
  evidenceReference?: string;
}
