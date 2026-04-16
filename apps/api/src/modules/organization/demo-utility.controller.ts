import { Controller, Post, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DemoUtilityService } from './demo-utility.service';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('Demo Tools')
@Controller({ path: 'demo-tools', version: '1' })
@UseGuards(JamiAuthGuard)
export class DemoUtilityController {
  constructor(private readonly demoService: DemoUtilityService) {}

  @Post('seed')
  @ApiOperation({ summary: 'Seed demo data for the current tenant' })
  seed(@Request() req) {
    return this.demoService.seed(req.jamiContext.tenantId);
  }

  @Post('reset')
  @ApiOperation({ summary: 'Reset/Clear data for the current tenant' })
  reset(@Request() req) {
    return this.demoService.reset(req.jamiContext.tenantId);
  }
}
