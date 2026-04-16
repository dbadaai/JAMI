import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReviewStatus } from '@prisma/client';

export class UpdateFeedbackStatusDto {
  @ApiProperty({ enum: ReviewStatus, description: 'New review status for the feedback' })
  @IsEnum(ReviewStatus)
  reviewStatus: ReviewStatus;
}
