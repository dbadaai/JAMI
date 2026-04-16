import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query,
  UseGuards
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { ObjectivesService } from './objectives.service';
import { CreateObjectiveDto } from './dto/create-objective.dto';
import { UpdateObjectiveDto } from './dto/update-objective.dto';
import { UpdateObjectiveProgressDto } from './dto/update-objective-progress.dto';
import { CreateObjectiveReviewDto } from './dto/create-objective-review.dto';
import { ObjectiveQueryDto } from './dto/objective-query.dto';
import { LinkObjectiveKpiDto, LinkObjectiveTaskDto } from './dto/link-objective.dto';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('Objectives')
@ApiHeader({ name: 'x-tenant-id', description: 'Tenant ID', required: true })
@ApiHeader({ name: 'x-company-id', description: 'Company ID', required: true })
@ApiHeader({ name: 'x-person-id', description: 'Person ID of the caller', required: true })
@Controller({ path: 'objectives', version: '1' })
@UseGuards(JamiAuthGuard)
export class ObjectivesController {
  constructor(private readonly objectivesService: ObjectivesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new strategic objective' })
  @ApiResponse({ status: 201, description: 'Objective created successfully' })
  create(@Body() createObjectiveDto: CreateObjectiveDto, @GetTenantContext() ctx: TenantContext) {
    return this.objectivesService.create(createObjectiveDto, ctx);
  }

  @Get()
  @ApiOperation({ summary: 'List objectives with multi-dimensional filtering' })
  findAll(@Query() query: ObjectiveQueryDto, @GetTenantContext() ctx: TenantContext) {
    return this.objectivesService.findAll(query, ctx);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific objective with hierarchy and metrics' })
  findOne(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.objectivesService.findOne(id, ctx);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update objective configuration' })
  update(
    @Param('id') id: string, 
    @Body() updateObjectiveDto: UpdateObjectiveDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.objectivesService.update(id, updateObjectiveDto, ctx);
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: 'Quick progress and review status update' })
  updateProgress(
    @Param('id') id: string, 
    @Body() progressDto: UpdateObjectiveProgressDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.objectivesService.updateProgress(id, progressDto, ctx);
  }

  @Post(':id/reviews')
  @ApiOperation({ summary: 'Add a periodic strategic review snapshot' })
  @ApiResponse({ status: 201, description: 'Review snapshot added' })
  addReview(
    @Param('id') id: string, 
    @Body() reviewDto: CreateObjectiveReviewDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.objectivesService.addReview(id, reviewDto, ctx);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete an objective' })
  remove(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.objectivesService.remove(id, ctx);
  }

  @Post(':id/links/kpi')
  @ApiOperation({ summary: 'Link a KPI to this objective' })
  linkKpi(
    @Param('id') id: string, 
    @Body() linkDto: LinkObjectiveKpiDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.objectivesService.linkKpi(id, linkDto, ctx);
  }

  @Post(':id/links/task')
  @ApiOperation({ summary: 'Link an operational task to this objective' })
  linkTask(
    @Param('id') id: string, 
    @Body() linkDto: LinkObjectiveTaskDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.objectivesService.linkTask(id, linkDto, ctx);
  }
}
