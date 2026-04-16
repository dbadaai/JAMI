import { IsString, IsEnum, IsUUID, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SourceModule } from '@prisma/client';

export class CreateCommentDto {
  @ApiProperty({ enum: SourceModule, description: 'The module this comment belongs to (e.g. TASK)' })
  @IsEnum(SourceModule)
  moduleCode: SourceModule;

  @ApiProperty({ description: 'The UUID of the record being commented on' })
  @IsUUID()
  recordId: string;

  @ApiProperty({ description: 'The content of the comment', minLength: 1 })
  @IsString()
  @MinLength(1)
  commentText: string;
}
