import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Query, 
    ParseUUIDPipe,
    UseGuards
  } from '@nestjs/common';
  import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
  import { CompetencyService } from './competency.service';
  import { CreateCompetencyDto } from './dto/create-competency.dto';
  import { UpdateCompetencyDto } from './dto/update-competency.dto';
  import { CreateCompetencyRequirementDto } from './dto/create-competency-requirement.dto';
  import { AssessPersonCompetencyDto } from './dto/assess-person-competency.dto';
  import { CompetencyQueryDto } from './dto/competency-query.dto';
  import { PersonCompetencyQueryDto } from './dto/person-competency-query.dto';
  import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
  import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
  import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
  
  @ApiTags('Competencies')
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @Controller({ path: 'competencies', version: '1' })
  @UseGuards(JamiAuthGuard)
  export class CompetencyController {
    constructor(private readonly service: CompetencyService) {}
  
    @Post()
    @ApiOperation({ summary: 'Create a new competency registry item' })
    create(@Body() dto: CreateCompetencyDto, @GetTenantContext() ctx: TenantContext) {
      return this.service.create(dto, ctx);
    }
  
    @Get()
    @ApiOperation({ summary: 'List and filter competencies' })
    findAll(@Query() query: CompetencyQueryDto, @GetTenantContext() ctx: TenantContext) {
      return this.service.findAll(query, ctx);
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Get specific competency details' })
    findOne(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
      return this.service.findOne(id, ctx);
    }
  
    @Patch(':id')
    @ApiOperation({ summary: 'Update competency properties' })
    update(
      @Param('id', ParseUUIDPipe) id: string, 
      @Body() dto: UpdateCompetencyDto, 
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.update(id, dto, ctx);
    }
  
    @Post('requirements')
    @ApiOperation({ summary: 'Configure a competency requirement for a specific role or group' })
    createRequirement(
      @Body() dto: CreateCompetencyRequirementDto, 
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.createRequirement(dto, ctx);
    }
  
    @Post('assess')
    @ApiOperation({ summary: 'Record a competency evaluation for a specific person' })
    assessPerson(
      @Body() dto: AssessPersonCompetencyDto, 
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.assessCompetency(dto, ctx);
    }
  
    @Get('person/:personId')
    @ApiOperation({ summary: 'Retrieve the active competency profile framework for a specific person' })
    getPersonProfile(
      @Param('personId', ParseUUIDPipe) personId: string,
      @Query() query: PersonCompetencyQueryDto,
      @GetTenantContext() ctx: TenantContext
    ) {
      return this.service.getPersonProfile(personId, query, ctx);
    }
  }
