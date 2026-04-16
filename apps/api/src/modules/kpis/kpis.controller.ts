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
import { KpisService } from './kpis.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';
import { CreateKpiReadingDto } from './dto/create-kpi-reading.dto';
import { CreateKpiTaskDto } from './dto/create-kpi-task.dto';
import { KpiQueryDto } from './dto/kpi-query.dto';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('KPIs')
@ApiHeader({ name: 'x-tenant-id', description: 'Tenant ID', required: true })
@ApiHeader({ name: 'x-company-id', description: 'Company ID', required: true })
@ApiHeader({ name: 'x-person-id', description: 'Person ID of the caller', required: true })
@Controller({ path: 'kpis', version: '1' })
@UseGuards(JamiAuthGuard)
export class KpisController {
  constructor(private readonly kpisService: KpisService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new KPI definition' })
  @ApiResponse({ status: 201, description: 'KPI created successfully' })
  create(@Body() createKpiDto: CreateKpiDto, @GetTenantContext() ctx: TenantContext) {
    return this.kpisService.create(createKpiDto, ctx);
  }

  @Get()
  @ApiOperation({ summary: 'List KPIs with filtering' })
  findAll(@Query() query: KpiQueryDto, @GetTenantContext() ctx: TenantContext) {
    return this.kpisService.findAll(query, ctx);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific KPI by ID' })
  findOne(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.kpisService.findOne(id, ctx);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a KPI definition' })
  update(
    @Param('id') id: string, 
    @Body() updateKpiDto: UpdateKpiDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.kpisService.update(id, updateKpiDto, ctx);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a KPI' })
  remove(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.kpisService.remove(id, ctx);
  }

  @Post(':id/readings')
  @ApiOperation({ summary: 'Add a new performance reading' })
  addReading(
    @Param('id') id: string, 
    @Body() createReadingDto: CreateKpiReadingDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.kpisService.addReading(id, createReadingDto, ctx);
  }

  @Post(':id/tasks')
  @ApiOperation({ summary: 'Escalate KPI to a corrective task' })
  @ApiResponse({ status: 201, description: 'Corrective task created' })
  createTask(
    @Param('id') id: string, 
    @Body() createKpiTaskDto: CreateKpiTaskDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.kpisService.createEscalationTask(id, createKpiTaskDto, ctx);
  }
}
