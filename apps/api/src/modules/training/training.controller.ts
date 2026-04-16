import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Query, 
    ParseUUIDPipe,
    UseGuards,
    ParseIntPipe
  } from '@nestjs/common';
  import { ApiTags, ApiOperation, ApiHeader, ApiQuery } from '@nestjs/swagger';
  import { TrainingService } from './training.service';
  import { CreateTrainingProgramDto } from './dto/create-training-program.dto';
  import { UpdateTrainingProgramDto } from './dto/update-training-program.dto';
  import { CreateTrainingEnrollmentDto } from './dto/create-training-enrollment.dto';
  import { UpdateTrainingEnrollmentDto } from './dto/update-training-enrollment.dto';
  import { TrainingProgramQueryDto } from './dto/training-program-query.dto';
  import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
  import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
  import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
  
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @UseGuards(JamiAuthGuard)
  export class BaseTrainingController {
      constructor(protected readonly service: TrainingService) {}
  }
  
  @ApiTags('Training Programs')
  @Controller({ path: 'training-programs', version: '1' })
  export class TrainingProgramController extends BaseTrainingController {
  
    @Post()
    @ApiOperation({ summary: 'Create a new training program offering' })
    create(@Body() dto: CreateTrainingProgramDto, @GetTenantContext() ctx: TenantContext) {
      return this.service.createProgram(dto, ctx);
    }
  
    @Get()
    @ApiOperation({ summary: 'List and filter training programs' })
    findAll(@Query() query: TrainingProgramQueryDto, @GetTenantContext() ctx: TenantContext) {
      return this.service.findAllPrograms(query, ctx);
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Get specific training program details' })
    findOne(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
      return this.service.findOneProgram(id, ctx);
    }
  
    @Patch(':id')
    @ApiOperation({ summary: 'Update training program properties' })
    update(
      @Param('id', ParseUUIDPipe) id: string, 
      @Body() dto: UpdateTrainingProgramDto, 
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.updateProgram(id, dto, ctx);
    }
  }
  
  
  @ApiTags('Training Enrollments')
  @Controller({ path: 'training-enrollments', version: '1' })
  export class TrainingEnrollmentController extends BaseTrainingController {
  
    @Post()
    @ApiOperation({ summary: 'Enroll a person or create training assignment' })
    createEnrollment(
      @Body() dto: CreateTrainingEnrollmentDto, 
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.createEnrollment(dto, ctx);
    }
  
    @Get('person/:personId')
    @ApiOperation({ summary: 'Retrieve the active training profile for a specific person' })
    getPersonEnrollments(
      @Param('personId', ParseUUIDPipe) personId: string,
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.getPersonEnrollments(personId, ctx);
    }
  
    @Patch(':id')
    @ApiOperation({ summary: 'Update training enrollment progression' })
    updateEnrollment(
      @Param('id', ParseUUIDPipe) id: string, 
      @Body() dto: UpdateTrainingEnrollmentDto, 
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.updateEnrollment(id, dto, ctx);
    }
  
    @Get('reports/expiring')
    @ApiOperation({ summary: 'Report: Find expiring certificates within time window' })
    @ApiQuery({ name: 'days', required: false, type: Number, description: 'Default is 90 days' })
    getExpiringCertificates(
      @Query('days') days: string,
      @GetTenantContext() ctx: TenantContext
    ) {
      const windowDays = days ? parseInt(days) : 90;
      return this.service.getExpiringCertificates(windowDays, ctx);
    }
  }
