import { Module } from '@nestjs/common';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { DemoUtilityController } from './demo-utility.controller';
import { DemoUtilityService } from './demo-utility.service';

@Module({
  controllers: [OrganizationController, DemoUtilityController],
  providers: [OrganizationService, DemoUtilityService],
  exports: [OrganizationService, DemoUtilityService],
})
export class OrganizationModule {}
