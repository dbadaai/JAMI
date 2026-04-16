import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  async getMyScore(ctx: TenantContext) {
    const score = await this.prisma.gameScore.findUnique({
      where: { personId: ctx.personId },
    });

    if (!score) {
      // Default score if none exists yet
      return {
        totalPoints: 0,
        level: 1,
        lastUpdatedAt: new Date(),
      };
    }

    return score;
  }

  async getMyTransactions(ctx: TenantContext) {
    return this.prisma.gameTransaction.findMany({
      where: {
        personId: ctx.personId,
        tenantId: ctx.tenantId,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getMyBadges(ctx: TenantContext) {
    return this.prisma.gamePersonBadge.findMany({
      where: {
        personId: ctx.personId,
        tenantId: ctx.tenantId,
      },
      include: {
        badge: true,
      },
      orderBy: { awardedAt: 'desc' },
    });
  }

  async createPointRule(data: any, ctx: TenantContext) {
    return this.prisma.gamePointRule.create({
      data: {
        ...data,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
      },
    });
  }
}
