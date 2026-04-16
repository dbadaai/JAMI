import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query, 
  ParseUUIDPipe, 
  HttpStatus, 
  HttpCode,
  UseGuards
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiHeader, 
  ApiQuery, 
  ApiResponse 
} from '@nestjs/swagger';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { UpdateFeedbackStatusDto } from './dto/update-feedback-status.dto';
import { MarkDuplicateDto } from './dto/mark-duplicate.dto';
import { CreateFeedbackTaskDto } from './dto/create-feedback-task.dto';
import { FeedbackQueryDto } from './dto/feedback-query.dto';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { ResolutionType } from '@prisma/client';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('Feedback')
@ApiHeader({ name: 'x-tenant-id', required: true, description: 'Development tenant ID' })
@ApiHeader({ name: 'x-company-id', required: false, description: 'Optional company ID' })
@Controller({ path: 'feedback', version: '1' })
@UseGuards(JamiAuthGuard)
export class FeedbackController {
  constructor(private readonly service: FeedbackService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new feedback or improvement item' })
  @ApiResponse({ status: 201, description: 'The feedback has been successfully captured.' })
  create(@Body() dto: CreateFeedbackDto, @GetTenantContext() ctx: TenantContext) {
    return this.service.create(dto, ctx);
  }

  @Get()
  @ApiOperation({ summary: 'List feedback items with filtering and pagination' })
  findAll(@Query() query: FeedbackQueryDto, @GetTenantContext() ctx: TenantContext) {
    return this.service.findAll(query, ctx);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single feedback item by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
    return this.service.findOne(id, ctx);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update editable feedback fields' })
  update(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: UpdateFeedbackDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.update(id, dto, ctx);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Explicitly update the review status of feedback' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: UpdateFeedbackStatusDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.updateStatus(id, dto.reviewStatus, ctx);
  }

  @Post(':id/resolve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resolve a feedback item with a specialized resolution type' })
  @ApiQuery({ name: 'resolutionType', enum: ResolutionType, required: true })
  resolve(
    @Param('id', ParseUUIDPipe) id: string, 
    @Query('resolutionType') resolutionType: ResolutionType, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.resolve(id, resolutionType, ctx);
  }

  @Post(':id/mark-duplicate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark feedback as a duplicate of an existing record' })
  markDuplicate(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: MarkDuplicateDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.markDuplicate(id, dto, ctx);
  }

  @Post(':id/create-task')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Escalate feedback: Create a linked task from this feedback item' })
  createTask(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: CreateFeedbackTaskDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.createTask(id, dto, ctx);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a feedback item' })
  remove(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
    return this.service.remove(id, ctx);
  }
}
