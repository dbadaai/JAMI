import { Controller, Get, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
import { GetTenantContext, TenantContext } from '../../common/decorators/tenant-context.decorator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Security')
@Controller({ path: 'roles', version: '1' })
@UseGuards(JamiAuthGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  findAll(@GetTenantContext() ctx: TenantContext) {
    return this.rolesService.findAll(ctx);
  }
}
