import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RisksService } from './risks.service';
import { CreateRiskDto } from './dto/create-risk.dto';
import { UpdateRiskDto } from './dto/update-risk.dto';
import { UpdateRiskScoringDto } from './dto/update-risk-scoring.dto';
import { UpdateRiskStatusDto } from './dto/update-risk-status.dto';
import { CreateRiskReviewDto } from './dto/create-risk-review.dto';
import { CreateRiskTaskDto } from './dto/create-risk-task.dto';
import { RiskQueryDto } from './dto/risk-query.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
import { GetTenantContext, type TenantContext } from '../../common/decorators/tenant-context.decorator';

@ApiTags('Risks')
@ApiBearerAuth()
@ApiHeader({ name: 'x-tenant-id', required: true })
@UseGuards(JamiAuthGuard)
@Controller({ path: 'risks', version: '1' })
export class RisksController {
  constructor(private readonly risksService: RisksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Risk entity' })
  create(@Body() createRiskDto: CreateRiskDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.create(ctx, createRiskDto);
  }

  @Get('heatmap')
  @ApiOperation({ summary: 'Retrieve bounded Heatmap matrix structure' })
  getHeatmap(@Query() query: RiskQueryDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.getHeatmap(ctx, query);
  }

  @Get()
  @ApiOperation({ summary: 'List Risks via query' })
  findAll(@Query() query: RiskQueryDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.findAll(ctx, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve Risk by ID' })
  findOne(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.findOne(ctx, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update Root Risk Properties' })
  update(@Param('id') id: string, @Body() dto: UpdateRiskDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.update(ctx, id, dto);
  }

  @Patch(':id/scoring')
  @ApiOperation({ summary: 'Patch numeric scoring mapping bands natively' })
  updateScoring(@Param('id') id: string, @Body() dto: UpdateRiskScoringDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.updateScoring(ctx, id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Elevate Risk State' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateRiskStatusDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.updateStatus(ctx, id, dto);
  }

  @Post(':id/reviews')
  @ApiOperation({ summary: 'Submit historic validation snapshot representing Review State' })
  addReview(@Param('id') id: string, @Body() dto: CreateRiskReviewDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.addReview(ctx, id, dto);
  }

  @Post(':id/create-task')
  @ApiOperation({ summary: 'Map canonical mitigation linkage task' })
  createTask(@Param('id') id: string, @Body() dto: CreateRiskTaskDto, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.createTask(ctx, id, dto);
  }

  @Post(':id/close')
  @ApiOperation({ summary: 'Permanently close the Risk cycle' })
  close(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.close(ctx, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete unrecoverable risk data' })
  remove(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.remove(ctx, id);
  }

  @Post('from-feedback/:feedbackId')
  @ApiOperation({ summary: 'Create direct system link originating from Feedback Context' })
  createFromFeedback(@Param('feedbackId') feedbackId: string, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.createFromFeedback(ctx, feedbackId);
  }

  @Post('from-kpi/:kpiId')
  @ApiOperation({ summary: 'Create direct ecosystem link mapping Kpi underperformance risks' })
  createFromKpi(@Param('kpiId') kpiId: string, @GetTenantContext() ctx: TenantContext) {
    return this.risksService.createFromKpi(ctx, kpiId);
  }
}
