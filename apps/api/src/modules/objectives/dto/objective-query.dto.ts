import { ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsEnum, 
  IsOptional, 
  IsString, 
  IsUUID 
} from 'class-validator';
import { 
  ObjectiveStatus, 
  ObjectiveType, 
  LevelType, 
  ObjectiveReviewStatus 
} from '@prisma/client';
import { Type } from 'class-transformer';

export class ObjectiveQueryDto {
  @ApiPropertyOptional({ enum: ObjectiveStatus })
  @IsEnum(ObjectiveStatus)
  @IsOptional()
  status?: ObjectiveStatus;

  @ApiPropertyOptional({ enum: ObjectiveType })
  @IsEnum(ObjectiveType)
  @IsOptional()
  objectiveType?: ObjectiveType;

  @ApiPropertyOptional({ enum: LevelType })
  @IsEnum(LevelType)
  @IsOptional()
  levelType?: LevelType;

  @ApiPropertyOptional({ enum: ObjectiveReviewStatus })
  @IsEnum(ObjectiveReviewStatus)
  @IsOptional()
  reviewStatus?: ObjectiveReviewStatus;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  ownerPersonId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  parentObjectiveId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  departmentId?: string;

  @ApiPropertyOptional({ example: 'Growth' })
  @IsString()
  @IsOptional()
  title?: string;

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
