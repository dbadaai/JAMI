import { IsUUID, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MarkDuplicateDto {
  @ApiProperty({ description: 'The UUID of the original feedback item this is a duplicate of' })
  @IsUUID()
  duplicateOfFeedbackId: string;

  @ApiPropertyOptional({ description: 'Optional reason for marking as duplicate' })
  @IsOptional()
  @IsString()
  reason?: string;
}
