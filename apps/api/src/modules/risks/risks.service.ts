import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RiskScoringService } from './services/risk-scoring.service';
import { TasksService } from '../tasks/tasks.service';
import { CreateRiskDto } from './dto/create-risk.dto';
import { UpdateRiskDto } from './dto/update-risk.dto';
import { UpdateRiskScoringDto } from './dto/update-risk-scoring.dto';
import { UpdateRiskStatusDto } from './dto/update-risk-status.dto';
import { CreateRiskReviewDto } from './dto/create-risk-review.dto';
import { CreateRiskTaskDto } from './dto/create-risk-task.dto';
import { RiskQueryDto } from './dto/risk-query.dto';
import { SourceModule, RiskStatus, RiskReviewStatus } from '@prisma/client';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';

@Injectable()
export class RisksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly riskScoring: RiskScoringService,
    private readonly tasksService: TasksService,
  ) {}

  async create(ctx: TenantContext, createRiskDto: CreateRiskDto) {
    const defaultScores = this.riskScoring.calculateScores(1, 1);
    
    // Defensive check
    const sponsor = await this.prisma.person.findUnique({
      where: { id: createRiskDto.sponsorPersonId, tenantId: ctx.tenantId }
    });
    if (!sponsor) {
      throw new BadRequestException(`Sponsor Person with ID ${createRiskDto.sponsorPersonId} not found in this tenant.`);
    }

    return this.prisma.risk.create({
      data: {
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        title: createRiskDto.title,
        description: createRiskDto.description,
        riskCategory: createRiskDto.riskCategory,
        riskSubcategory: createRiskDto.riskSubcategory,
        sourceType: createRiskDto.sourceType,
        sourceRecordId: createRiskDto.sourceRecordId,
        ownerPersonId: ctx.personId!,
        sponsorPersonId: createRiskDto.sponsorPersonId!,
        businessUnitId: createRiskDto.businessUnitId,
        departmentId: createRiskDto.departmentId,
        teamId: createRiskDto.teamId,
        siteId: createRiskDto.siteId,
        likelihoodScore: 1,
        impactScore: 1,
        inherentRiskScore: defaultScores.inherentRiskScore,
        status: RiskStatus.OPEN,
        reviewStatus: RiskReviewStatus.NOT_REVIEWED,
      },
    });
  }

  async findAll(ctx: TenantContext, query: RiskQueryDto) {
    const { skip = 0, limit = 50, riskCategory, status, ownerPersonId, departmentId, siteId } = query;

    const where: any = {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      deletedAt: null,
    };

    if (riskCategory) where.riskCategory = riskCategory;
    if (status) where.status = status;
    if (ownerPersonId) where.ownerPersonId = ownerPersonId;
    if (departmentId) where.departmentId = departmentId;
    if (siteId) where.siteId = siteId;

    const [items, total] = await Promise.all([
      this.prisma.risk.findMany({
        where,
        skip: Number(skip),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.risk.count({ where }),
    ]);

    return { items, meta: { total, skip, limit } };
  }

  async findOne(ctx: TenantContext, id: string) {
    const risk = await this.prisma.risk.findFirst({
      where: { id, tenantId: ctx.tenantId, deletedAt: null },
      include: {
        reviews: { orderBy: { createdAt: 'desc' } },
        tasks: { include: { task: true } },
      },
    });

    if (!risk) throw new NotFoundException('Risk not found');
    return risk;
  }

  async update(ctx: TenantContext, id: string, dto: UpdateRiskDto) {
    await this.findOne(ctx, id); // Ensure it exists and isn't deleted/closed context
    
    return this.prisma.risk.update({
      where: { id },
      data: {
        ...dto,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
  }

  async updateScoring(ctx: TenantContext, id: string, dto: UpdateRiskScoringDto) {
    await this.findOne(ctx, id);
    const scores = this.riskScoring.calculateScores(
      dto.likelihoodScore, 
      dto.impactScore, 
      dto.residualLikelihoodScore, 
      dto.residualImpactScore
    );

    return this.prisma.risk.update({
      where: { id },
      data: {
        likelihoodScore: dto.likelihoodScore,
        impactScore: dto.impactScore,
        residualLikelihoodScore: dto.residualLikelihoodScore,
        residualImpactScore: dto.residualImpactScore,
        inherentRiskScore: scores.inherentRiskScore,
        residualRiskScore: scores.residualRiskScore,
        controlEffectiveness: dto.controlEffectiveness,
      },
    });
  }

  async updateStatus(ctx: TenantContext, id: string, dto: UpdateRiskStatusDto) {
    await this.findOne(ctx, id);
    
    // TODO: emit notification if escalated
    return this.prisma.risk.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  async addReview(ctx: TenantContext, id: string, dto: CreateRiskReviewDto) {
    const risk = await this.findOne(ctx, id);
    
    if (risk.status === RiskStatus.CLOSED) {
      throw new BadRequestException('Cannot add review to closed risk');
    }

    // Update parent risk reviewStatus natively
    await this.prisma.risk.update({
      where: { id },
      data: { 
        reviewStatus: dto.reviewStatus,
        reviewDate: new Date()
      }
    });

    return this.prisma.riskReview.create({
      data: {
        tenantId: ctx.tenantId,
        riskId: id,
        reviewDate: new Date(),
        reviewStatus: dto.reviewStatus,
        reviewNote: dto.reviewNote,
        reviewedByPersonId: ctx.personId!, // From guarded request
      },
    });
  }

  async createTask(ctx: TenantContext, id: string, dto: CreateRiskTaskDto) {
    await this.findOne(ctx, id);

    // Call TasksService internal orchestrator
    const task = await this.tasksService.create({
      title: dto.title,
      description: dto.description || '',
      taskType: 'RISK' as any,
      sourceModule: SourceModule.RISK,
      sourceRecordId: id,
      assignedToPersonId: dto.assignedToPersonId,
      dueDate: dto.dueDate ? new Date(dto.dueDate).toISOString() : new Date().toISOString(),
      priority: dto.priority || 'MEDIUM' as any,
    }, ctx);

    // Link task explicitly inside Risk namespace
    await this.prisma.riskTask.create({
      data: {
        tenantId: ctx.tenantId,
        riskId: id,
        taskId: task.id,
      }
    });

    // TODO: emit mitigation task assigned notification
    return task;
  }

  async close(ctx: TenantContext, id: string) {
    const risk = await this.findOne(ctx, id);
    if (risk.status === RiskStatus.CLOSED) return risk;

    return this.prisma.risk.update({
      where: { id },
      data: {
        status: RiskStatus.CLOSED,
        closedAt: new Date(),
      },
    }).then(async (updatedRisk) => {
      // TODO: Gamification Hook
      // await this.gamificationEngineService.processEvent(
      //   GameEventType.RISK_MITIGATED,
      //   'RISK',
      //   updatedRisk.ownerPersonId,
      //   updatedRisk.id,
      //   `Mitigated risk: ${updatedRisk.title}`,
      //   ctx
      // );
      return updatedRisk;
    });
  }

  async remove(ctx: TenantContext, id: string) {
    const risk = await this.findOne(ctx, id);
    if (risk.deletedAt) return; // already deleted

    return this.prisma.risk.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }

  async getHeatmap(ctx: TenantContext, query: RiskQueryDto) {
    // We will do MVP grouping in code fetching the bounded list. 
    // This allows max flexibility for 5x5 layout without complex raw query boundaries.
    
    const where: any = {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      deletedAt: null,
      status: { notIn: ['CLOSED', 'REJECTED'] }
    };

    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.siteId) where.siteId = query.siteId;
    if (query.riskCategory) where.riskCategory = query.riskCategory;
    if (query.ownerPersonId) where.ownerPersonId = query.ownerPersonId;

    const risks = await this.prisma.risk.findMany({
      where,
      select: {
        id: true,
        likelihoodScore: true,
        impactScore: true,
        residualLikelihoodScore: true,
        residualImpactScore: true,
        inherentRiskScore: true,
      }
    });

    const isResidual = query.scoreType === 'residual';
    const matrix: any[] = [];

    // Initialize 5x5 structure logically
    for (let l = 1; l <= 5; l++) {
      for (let i = 1; i <= 5; i++) {
        matrix.push({ likelihoodScore: l, impactScore: i, riskCount: 0, riskIds: [] });
      }
    }

    risks.forEach(r => {
      let lScore = r.likelihoodScore;
      let iScore = r.impactScore;
      if (isResidual && r.residualLikelihoodScore && r.residualImpactScore) {
         lScore = r.residualLikelihoodScore;
         iScore = r.residualImpactScore;
      }
      
      const targetBucket = matrix.find(b => b.likelihoodScore === lScore && b.impactScore === iScore);
      if (targetBucket) {
        targetBucket.riskCount += 1;
        targetBucket.riskIds.push(r.id);
      }
    });

    return matrix;
  }

  async createFromFeedback(ctx: TenantContext, feedbackId: string) {
    const feedback = await this.prisma.feedbackItem.findFirst({
      where: { id: feedbackId, tenantId: ctx.tenantId }
    });
    if (!feedback) throw new NotFoundException('Feedback not found');

    const created = await this.create(ctx, {
      title: `Risk stemming from Feedback: ${feedback.title}`,
      description: `Origin Feedback Description: ${feedback.description}`,
      riskCategory: 'OTHER' as any,
      sourceType: 'FEEDBACK' as any,
      sourceRecordId: feedback.id,
      ownerPersonId: ctx.personId!, 
    });
    return created;
  }

  async createFromKpi(ctx: TenantContext, kpiId: string) {
    const kpi = await this.prisma.kpi.findFirst({
      where: { id: kpiId, tenantId: ctx.tenantId }
    });
    if (!kpi) throw new NotFoundException('KPI not found');

    return this.create(ctx, {
      title: `Risk stemming from KPI: ${kpi.name}`,
      description: `KPI Configuration: ${kpi.description}`,
      riskCategory: 'OTHER' as any,
      sourceType: 'KPI' as any,
      sourceRecordId: kpi.id,
      ownerPersonId: kpi.ownerPersonId, // Map Owner Explicitly
    });
  }
}
