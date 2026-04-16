import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateKpiDto } from './create-kpi.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { KpiStatus } from '@prisma/client';

export class UpdateKpiDto extends PartialType(CreateKpiDto) {
  @ApiPropertyOptional({ enum: KpiStatus })
  @IsEnum(KpiStatus)
  @IsOptional()
  status?: KpiStatus;
}
