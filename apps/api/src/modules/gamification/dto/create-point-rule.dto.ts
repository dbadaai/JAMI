import { IsEnum, IsString, IsInt, IsOptional, IsBoolean, Min } from 'class-validator';
import { GameEventType } from '@prisma/client';

export class CreatePointRuleDto {
  @IsEnum(GameEventType)
  eventType: GameEventType;

  @IsString()
  moduleCode: string;

  @IsInt()
  @Min(0)
  points: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxPerDay?: number;

  @IsOptional()
  @IsBoolean()
  activeFlag?: boolean;
}
