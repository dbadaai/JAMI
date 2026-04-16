import { 
  IsOptional, 
  IsInt, 
  IsString, 
  IsEnum, 
  IsUUID, 
  IsBoolean, 
  Min 
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { 
  FeedbackType, 
  ReviewStatus, 
  Severity 
} from '@prisma/client';

export class FeedbackQueryDto {
  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ minimum: 1, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({ description: 'Search term for title and description' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: FeedbackType })
  @IsOptional()
  @IsEnum(FeedbackType)
  feedbackType?: FeedbackType;

  @ApiPropertyOptional({ enum: ReviewStatus })
  @IsOptional()
  @IsEnum(ReviewStatus)
  reviewStatus?: ReviewStatus;

  @ApiPropertyOptional({ enum: Severity })
  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;

  @ApiPropertyOptional({ description: 'Filter by submitter UUID' })
  @IsOptional()
  @IsUUID()
  submittedByPersonId?: string;

  @ApiPropertyOptional({ description: 'Filter by reviewer UUID' })
  @IsOptional()
  @IsUUID()
  reviewerPersonId?: string;

  @ApiPropertyOptional({ description: 'Filter by department UUID' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Filter by site UUID' })
  @IsOptional()
  @IsUUID()
  siteId?: string;

  @ApiPropertyOptional({ description: 'Filter only duplicates' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  duplicateFlag?: boolean;
}
