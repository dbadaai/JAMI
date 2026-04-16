import { Module } from '@nestjs/common';
import { KpisService } from './kpis.service';
import { KpisController } from './kpis.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { TasksModule } from '../tasks/tasks.module';
import { AiModule } from '../ai/ai.module';
import { KpiCalculationService } from './services/kpi-calculation.service';

@Module({
  imports: [PrismaModule, TasksModule, AiModule],
  controllers: [KpisController],
  providers: [KpisService, KpiCalculationService],
  exports: [KpisService],
})
export class KpisModule {}
