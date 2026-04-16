import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { TenantContext } from '../../../common/decorators/tenant-context.decorator';
import { LeaderboardQueryDto } from '../dto/leaderboard-query.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Fetch top players based on total points.
   * Supports department and team filtering.
   */
  async getLeaderboard(query: LeaderboardQueryDto, ctx: TenantContext) {
    const { tenantId, companyId } = ctx;
    const { departmentId, teamId, limit = 10 } = query;

    const where: Prisma.GameScoreWhereInput = {
      tenantId,
      companyId,
    };

    // If filtering by department or team, we need to join with Person
    if (departmentId || teamId) {
      where.person = {
        departmentId: departmentId || undefined,
        teamId: teamId || undefined,
      };
    }

    const leaders = await this.prisma.gameScore.findMany({
      where,
      orderBy: {
        totalPoints: 'desc',
      },
      take: limit,
      include: {
        person: {
          select: {
            id: true,
            fullName: true,
            firstName: true,
            lastName: true,
            departmentId: true,
            teamId: true,
          },
        },
      },
    });

    // Add rank mapping
    return leaders.map((item, index) => ({
      rank: index + 1,
      personId: item.personId,
      fullName: item.person.fullName,
      points: item.totalPoints,
      level: item.level,
      departmentId: item.person.departmentId,
      teamId: item.person.teamId,
    }));
  }
}
