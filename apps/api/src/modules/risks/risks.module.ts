import { Module } from '@nestjs/common';
import { RisksService } from './risks.service';
import { RisksController } from './risks.controller';
import { RiskScoringService } from './services/risk-scoring.service';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [PrismaModule, TasksModule],
  controllers: [RisksController],
  providers: [RisksService, RiskScoringService],
  exports: [RisksService],
})
export class RisksModule {}
