import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateObjectiveDto } from './create-objective.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { ObjectiveStatus } from '@prisma/client';

export class UpdateObjectiveDto extends PartialType(CreateObjectiveDto) {
  @ApiPropertyOptional({ enum: ObjectiveStatus })
  @IsEnum(ObjectiveStatus)
  @IsOptional()
  status?: ObjectiveStatus;
}
