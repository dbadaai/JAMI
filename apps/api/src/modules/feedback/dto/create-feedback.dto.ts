import { 
  IsString, 
  IsEnum, 
  IsUUID, 
  IsOptional, 
  MinLength, 
  MaxLength 
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  FeedbackType, 
  SourceChannel, 
  SourceActorType, 
  Severity 
} from '@prisma/client';

export class CreateFeedbackDto {
  @ApiProperty({ description: 'Feedback title', minLength: 3 })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @ApiProperty({ description: 'Detailed feedback description', minLength: 5 })
  @IsString()
  @MinLength(5)
  description: string;

  @ApiProperty({ enum: FeedbackType, description: 'The category of feedback (e.g. IMPROVEMENT)' })
  @IsEnum(FeedbackType)
  feedbackType: FeedbackType;

  @ApiPropertyOptional({ enum: SourceChannel, default: SourceChannel.WEB })
  @IsOptional()
  @IsEnum(SourceChannel)
  sourceChannel?: SourceChannel = SourceChannel.WEB;

  @ApiPropertyOptional({ enum: SourceActorType })
  @IsOptional()
  @IsEnum(SourceActorType)
  sourceActorType?: SourceActorType;

  @ApiPropertyOptional({ description: 'Optional department ID link' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Optional site ID link' })
  @IsOptional()
  @IsUUID()
  siteId?: string;

  @ApiPropertyOptional({ enum: Severity, default: Severity.MEDIUM })
  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity = Severity.MEDIUM;

  @ApiPropertyOptional({ description: 'Name of the submittor if external/anonymous' })
  @IsOptional()
  @IsString()
  submittedByName?: string;

  @ApiPropertyOptional({ description: 'Optional customer name link' })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiPropertyOptional({ description: 'Optional supplier name link' })
  @IsOptional()
  @IsString()
  supplierName?: string;

  @ApiPropertyOptional({ description: 'External reference number or ID' })
  @IsOptional()
  @IsString()
  externalReference?: string;
}
