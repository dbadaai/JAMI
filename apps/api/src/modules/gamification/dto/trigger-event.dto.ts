import { IsEnum, IsString, IsOptional, IsUUID } from 'class-validator';
import { GameEventType } from '@prisma/client';

export class TriggerEventDto {
  @IsEnum(GameEventType)
  eventType: GameEventType;

  @IsString()
  moduleCode: string;

  @IsString()
  @IsUUID()
  personId: string;

  @IsOptional()
  @IsString()
  recordId?: string;

  @IsOptional()
  @IsString()
  referenceNote?: string;
}
