import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Query, 
  UseGuards 
} from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { GamificationEngineService } from './services/gamification-engine.service';
import { LeaderboardService } from './services/leaderboard.service';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { TriggerEventDto } from './dto/trigger-event.dto';
import { LeaderboardQueryDto } from './dto/leaderboard-query.dto';
import { CreatePointRuleDto } from './dto/create-point-rule.dto';

@Controller('gamification')
@UseGuards(JamiAuthGuard)
export class GamificationController {
  constructor(
    private readonly gamificationService: GamificationService,
    private readonly engineService: GamificationEngineService,
    private readonly leaderboardService: LeaderboardService,
  ) {}

  @Post('events')
  async triggerEvent(
    @Body() dto: TriggerEventDto,
    @GetTenantContext() ctx: TenantContext,
  ) {
    return this.engineService.processEvent(
      dto.eventType,
      dto.moduleCode,
      dto.personId,
      dto.recordId,
      dto.referenceNote,
      ctx,
    );
  }

  @Get('score/me')
  async getMyScore(@GetTenantContext() ctx: TenantContext) {
    return this.gamificationService.getMyScore(ctx);
  }

  @Get('leaderboard')
  async getLeaderboard(
    @Query() query: LeaderboardQueryDto,
    @GetTenantContext() ctx: TenantContext,
  ) {
    return this.leaderboardService.getLeaderboard(query, ctx);
  }

  @Get('transactions/me')
  async getMyTransactions(@GetTenantContext() ctx: TenantContext) {
    return this.gamificationService.getMyTransactions(ctx);
  }

  @Get('badges/me')
  async getMyBadges(@GetTenantContext() ctx: TenantContext) {
    return this.gamificationService.getMyBadges(ctx);
  }

  @Post('rules')
  async createRule(
    @Body() dto: CreatePointRuleDto,
    @GetTenantContext() ctx: TenantContext,
  ) {
    return this.gamificationService.createPointRule(dto, ctx);
  }
}
