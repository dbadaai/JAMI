import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsEnum, 
  IsInt, 
  IsNotEmpty, 
  IsOptional, 
  IsString, 
  Max, 
  Min 
} from 'class-validator';
import { ObjectiveReviewStatus } from '@prisma/client';

export class UpdateObjectiveProgressDto {
  @ApiProperty({ example: 50 })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsNotEmpty()
  progressPercent: number;

  @ApiProperty({ enum: ObjectiveReviewStatus })
  @IsEnum(ObjectiveReviewStatus)
  @IsNotEmpty()
  reviewStatus: ObjectiveReviewStatus;

  @ApiPropertyOptional({ example: 'Significant progress in digital infrastructure.' })
  @IsString()
  @IsOptional()
  reason?: string;
}
