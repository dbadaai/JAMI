import { ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsEnum, 
  IsOptional, 
  IsString, 
  IsUUID,
  IsAlpha
} from 'class-validator';
import { KpiStatus, DirectionType } from '@prisma/client';
import { Type } from 'class-transformer';

export class KpiQueryDto {
  @ApiPropertyOptional({ enum: KpiStatus })
  @IsEnum(KpiStatus)
  @IsOptional()
  status?: KpiStatus;

  @ApiPropertyOptional({ enum: DirectionType })
  @IsEnum(DirectionType)
  @IsOptional()
  directionType?: DirectionType;

  @ApiPropertyOptional({ example: 'Growth' })
  @IsString()
  @IsAlpha()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  ownerPersonId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  objectiveId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  companyId?: string;

  @ApiPropertyOptional({ example: 'KPI-G-' })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  skip?: number = 0;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  take?: number = 20;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}
