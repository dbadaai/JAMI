import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Query, 
  ParseUUIDPipe,
  UseGuards
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { AttachmentsService } from './attachments.service';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { SourceModule } from '@prisma/client';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('Attachments')
@ApiHeader({ name: 'x-tenant-id', required: true, description: 'Development tenant context ID' })
@Controller({ path: 'attachments', version: '1' })
@UseGuards(JamiAuthGuard)
export class AttachmentsController {
  constructor(private readonly service: AttachmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new file attachment for a record' })
  create(
    @Body() dto: CreateAttachmentDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.create(dto, ctx);
  }

  @Get()
  @ApiOperation({ summary: 'List attachments for a specific module record' })
  @ApiQuery({ name: 'moduleCode', enum: SourceModule, required: true })
  @ApiQuery({ name: 'recordId', required: true })
  findAll(
    @Query('moduleCode') moduleCode: SourceModule,
    @Query('recordId', ParseUUIDPipe) recordId: string,
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.findAll(moduleCode, recordId, ctx);
  }
}
