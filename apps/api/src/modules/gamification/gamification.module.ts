import { Module, Global } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { GamificationController } from './gamification.controller';
import { GamificationEngineService } from './services/gamification-engine.service';
import { LeaderboardService } from './services/leaderboard.service';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [GamificationController],
  providers: [
    GamificationService,
    GamificationEngineService,
    LeaderboardService,
  ],
  exports: [
    GamificationService,
    GamificationEngineService,
    LeaderboardService,
  ],
})
export class GamificationModule {}
