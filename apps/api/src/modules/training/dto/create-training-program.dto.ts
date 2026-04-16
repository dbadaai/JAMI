import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, MaxLength, IsBoolean, IsNumber, IsUUID } from 'class-validator';
import { DeliveryMode, TrainingStatus } from '@prisma/client';

export class CreateTrainingProgramDto {
  @ApiProperty()
  @IsString()
  @MaxLength(50)
  code: string;

  @ApiProperty()
  @IsString()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ enum: DeliveryMode })
  @IsEnum(DeliveryMode)
  deliveryMode: DeliveryMode;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  providerName?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  durationHours?: number;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  linkedCompetencyId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  targetAudience?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  mandatoryFlag?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  certificationProvidedFlag?: boolean;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  certificateValidityMonths?: number;

  @ApiPropertyOptional({ enum: TrainingStatus })
  @IsEnum(TrainingStatus)
  @IsOptional()
  status?: TrainingStatus;
}
