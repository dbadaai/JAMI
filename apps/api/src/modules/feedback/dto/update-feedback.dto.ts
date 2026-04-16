import { 
  IsString, 
  IsEnum, 
  IsUUID, 
  IsOptional, 
  MinLength, 
  MaxLength 
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Severity } from '@prisma/client';

export class UpdateFeedbackDto {
  @ApiPropertyOptional({ description: 'Updated title' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  title?: string;

  @ApiPropertyOptional({ description: 'Updated description' })
  @IsOptional()
  @IsString()
  @MinLength(5)
  description?: string;

  @ApiPropertyOptional({ enum: Severity })
  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;

  @ApiPropertyOptional({ description: 'Assign a reviewer to the feedback' })
  @IsOptional()
  @IsUUID()
  reviewerPersonId?: string;

  @ApiPropertyOptional({ description: 'Link to a different department' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Link to a different site' })
  @IsOptional()
  @IsUUID()
  siteId?: string;
}
