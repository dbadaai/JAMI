import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { GameEventType, CriteriaType, Prisma } from '@prisma/client';
import type { TenantContext } from '../../../common/decorators/tenant-context.decorator';

@Injectable()
export class GamificationEngineService {
  private readonly logger = new Logger(GamificationEngineService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Core logic for processing a gamification event.
   * Calculates points, updates scores, checks for levels and badges.
   */
  async processEvent(
    eventType: GameEventType,
    moduleCode: string,
    personId: string,
    recordId?: string,
    referenceNote?: string,
    ctx?: TenantContext
  ) {
    const tenantId = ctx?.tenantId;
    const companyId = ctx?.companyId;

    if (!tenantId || !companyId) {
      this.logger.warn(`Missing context for gamification event: ${eventType}`);
      return;
    }

    // 1. Find matching rule
    const rule = await this.prisma.gamePointRule.findFirst({
      where: {
        tenantId,
        companyId,
        eventType,
        moduleCode,
        activeFlag: true,
      },
    });

    if (!rule) {
      this.logger.debug(`No active point rule found for ${eventType} in ${moduleCode}`);
      return;
    }

    // 2. Validate Max Per Day
    if (rule.maxPerDay) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const pointsToday = await this.prisma.gameTransaction.aggregate({
        where: {
          tenantId,
          personId,
          eventType,
          moduleCode,
          createdAt: {
            gte: todayStart,
            lte: todayEnd,
          },
        },
        _sum: {
          points: true,
        },
      });

      const currentPoints = pointsToday._sum.points || 0;
      if (currentPoints >= rule.maxPerDay) {
        this.logger.debug(`Max points per day reached for ${personId} on ${eventType}`);
        return;
      }
    }

    // 3. Create Transaction
    await this.prisma.gameTransaction.create({
      data: {
        tenantId,
        companyId,
        personId,
        eventType,
        moduleCode,
        recordId,
        points: rule.points,
        referenceNote,
      },
    });

    // 4. Update GameScore
    const score = await this.prisma.gameScore.upsert({
      where: { personId },
      create: {
        tenantId,
        companyId,
        personId,
        totalPoints: rule.points,
        level: this.calculateLevel(rule.points),
      },
      update: {
        totalPoints: { increment: rule.points },
        lastUpdatedAt: new Date(),
      },
    });

    // 5. Recalculate Level
    const newLevel = this.calculateLevel(score.totalPoints);
    if (newLevel !== score.level) {
      await this.prisma.gameScore.update({
        where: { id: score.id },
        data: { level: newLevel },
      });
      this.logger.log(`Person ${personId} leveled up to ${newLevel}!`);
    }

    // 6. Evaluate Badges
    await this.evaluateBadges(personId, ctx);

    return {
      pointsAwarded: rule.points,
      newTotal: score.totalPoints + rule.points,
      level: newLevel,
    };
  }

  /**
   * MVP Level Logic: every 100 points = +1 level.
   * Level 1 starts at 0 pts.
   */
  private calculateLevel(totalPoints: number): number {
    return Math.floor(totalPoints / 100) + 1;
  }

  /**
   * Check if any badges should be awarded based on current total points or action counts.
   */
  private async evaluateBadges(personId: string, ctx: TenantContext) {
    const { tenantId, companyId } = ctx;

    // Fetch active badges for this tenant
    const badges = await this.prisma.gameBadge.findMany({
      where: {
        tenantId,
        activeFlag: true,
      },
    });

    for (const badge of badges) {
      // Check if already awarded
      const existing = await this.prisma.gamePersonBadge.findFirst({
        where: {
          personId,
          badgeId: badge.id,
        },
      });

      if (existing) continue;

      let awarded = false;
      const criteriaValue = parseInt(badge.criteriaValue);

      if (badge.criteriaType === CriteriaType.POINTS) {
        const score = await this.prisma.gameScore.findUnique({ where: { personId } });
        if (score && score.totalPoints >= criteriaValue) {
          awarded = true;
        }
      } else if (badge.criteriaType === CriteriaType.COUNT) {
        const count = await this.prisma.gameTransaction.count({
          where: { personId, tenantId },
        });
        if (count >= criteriaValue) {
          awarded = true;
        }
      }

      if (awarded) {
        await this.prisma.gamePersonBadge.create({
          data: {
            tenantId,
            companyId,
            personId,
            badgeId: badge.id,
          },
        });
        this.logger.log(`Badge Awarded: ${badge.title} to ${personId}`);
      }
    }
  }
}
