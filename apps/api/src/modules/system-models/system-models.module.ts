import { Module } from '@nestjs/common';
import { SystemModelsService } from './system-models.service';
import { SystemModelsController } from './system-models.controller';

@Module({
  controllers: [SystemModelsController],
  providers: [SystemModelsService],
  exports: [SystemModelsService],
})
export class SystemModelsModule {}
