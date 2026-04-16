import { 
  Controller, 
  Get, 
  Post, 
  Patch, 
  Delete, 
  Body, 
  Param, 
  UseGuards 
} from '@nestjs/common';
import { SystemModelsService } from './system-models.service';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
import { GetTenantContext, TenantContext } from '../../common/decorators/tenant-context.decorator';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Admin / System Models')
@Controller({ path: 'system-models', version: '1' })
@UseGuards(JamiAuthGuard)
export class SystemModelsController {
  constructor(private readonly service: SystemModelsService) {}

  @Get('whitelist')
  @ApiOperation({ summary: 'Get list of whitelisted models' })
  getWhitelist() {
    return this.service.getWhitelist();
  }

  @Get(':modelName')
  @ApiOperation({ summary: 'List records for a model' })
  findAll(
    @Param('modelName') modelName: string, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.findAll(modelName, ctx);
  }

  @Get(':modelName/:id')
  @ApiOperation({ summary: 'Get a single record' })
  findOne(
    @Param('modelName') modelName: string, 
    @Param('id') id: string, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.findOne(modelName, id, ctx);
  }

  @Post(':modelName')
  @ApiOperation({ summary: 'Create a record' })
  create(
    @Param('modelName') modelName: string, 
    @Body() data: any, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.create(modelName, data, ctx);
  }

  @Patch(':modelName/:id')
  @ApiOperation({ summary: 'Update a record' })
  update(
    @Param('modelName') modelName: string, 
    @Param('id') id: string, 
    @Body() data: any, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.update(modelName, id, data, ctx);
  }

  @Delete(':modelName/:id')
  @ApiOperation({ summary: 'Delete a record' })
  remove(
    @Param('modelName') modelName: string, 
    @Param('id') id: string, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.remove(modelName, id, ctx);
  }
}
