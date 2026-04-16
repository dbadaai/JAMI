import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RiskStatus } from '@prisma/client';

export class UpdateRiskStatusDto {
  @ApiProperty({ enum: RiskStatus })
  @IsEnum(RiskStatus)
  status: RiskStatus;
}
