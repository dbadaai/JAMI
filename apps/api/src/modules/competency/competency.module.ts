import { Module } from '@nestjs/common';
import { CompetencyService } from './competency.service';
import { CompetencyController } from './competency.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { CompetencyGapService } from './services/competency-gap.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [PrismaModule, AiModule],
  controllers: [CompetencyController],
  providers: [CompetencyService, CompetencyGapService],
  exports: [CompetencyService],
})
export class CompetencyModule {}
