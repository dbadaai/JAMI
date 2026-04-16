import { 
  IsString, 
  IsEnum, 
  IsUUID, 
  IsInt, 
  MinLength, 
  IsUrl, 
  IsOptional 
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SourceModule } from '@prisma/client';

export class CreateAttachmentDto {
  @ApiProperty({ enum: SourceModule, description: 'The module this attachment belongs to' })
  @IsEnum(SourceModule)
  moduleCode: SourceModule;

  @ApiProperty({ description: 'The UUID of the record being attached to' })
  @IsUUID()
  recordId: string;

  @ApiProperty({ description: 'Original file name' })
  @IsString()
  @MinLength(1)
  fileName: string;

  @ApiProperty({ description: 'MIME type or file extension' })
  @IsString()
  fileType: string;

  @ApiProperty({ description: 'File size in bytes' })
  @IsInt()
  fileSize: number;

  @ApiPropertyOptional({ description: 'Mocked file URL (placeholder)' })
  @IsOptional()
  @IsUrl()
  fileUrl?: string;
}
