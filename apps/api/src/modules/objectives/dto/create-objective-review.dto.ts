import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsDateString, 
  IsEnum, 
  IsInt, 
  IsNotEmpty, 
  IsOptional, 
  IsString, 
  Max, 
  Min, 
  IsUUID 
} from 'class-validator';
import { ObjectiveReviewStatus } from '@prisma/client';

export class CreateObjectiveReviewDto {
  @ApiProperty({ example: '2026-04-04T00:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  reviewDate: string;

  @ApiProperty({ enum: ObjectiveReviewStatus })
  @IsEnum(ObjectiveReviewStatus)
  @IsNotEmpty()
  reviewStatus: ObjectiveReviewStatus;

  @ApiProperty({ example: 45 })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsNotEmpty()
  progressPercent: number;

  @ApiPropertyOptional({ example: 'Review of Q1 deliverables.' })
  @IsString()
  @IsOptional()
  reviewNote?: string;
}
