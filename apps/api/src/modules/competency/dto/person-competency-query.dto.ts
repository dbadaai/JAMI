import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { GapStatus } from '@prisma/client';

export class PersonCompetencyQueryDto {
  @ApiPropertyOptional({ enum: GapStatus })
  @IsEnum(GapStatus)
  @IsOptional()
  gapStatus?: GapStatus;
}
