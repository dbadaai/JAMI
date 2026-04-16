import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateCompetencyDto } from './dto/create-competency.dto';
import { UpdateCompetencyDto } from './dto/update-competency.dto';
import { CreateCompetencyRequirementDto } from './dto/create-competency-requirement.dto';
import { AssessPersonCompetencyDto } from './dto/assess-person-competency.dto';
import { CompetencyQueryDto } from './dto/competency-query.dto';
import { PersonCompetencyQueryDto } from './dto/person-competency-query.dto';
import { CompetencyGapService } from './services/competency-gap.service';
import { AiService } from '../ai/ai.service';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { Prisma, CompetencyStatus } from '@prisma/client';

@Injectable()
export class CompetencyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gapService: CompetencyGapService,
    private readonly aiService: AiService
  ) {}

  async create(dto: CreateCompetencyDto, ctx: TenantContext) {
    // Check code uniqueness within company boundary
    const existing = await this.prisma.competency.findFirst({
      where: { tenantId: ctx.tenantId, companyId: ctx.companyId, code: dto.code }
    });
    if (existing) throw new BadRequestException('Competency code already exists in this company');

    return this.prisma.competency.create({
      data: {
        ...dto,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId
      }
    });
  }

  async findAll(query: CompetencyQueryDto, ctx: TenantContext) {
    const { search, type, category, status, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.CompetencyWhereInput = {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      deletedAt: null
    };

    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (type) where.competencyType = type;
    if (category) where.category = category;
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      this.prisma.competency.findMany({
        where, skip, take: limit, orderBy: { code: 'asc' }
      }),
      this.prisma.competency.count({ where })
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
    };
  }

  async findOne(id: string, ctx: TenantContext) {
    const item = await this.prisma.competency.findFirst({
      where: { id, tenantId: ctx.tenantId, deletedAt: null }
    });
    if (!item) throw new NotFoundException('Competency not found');
    return item;
  }

  async update(id: string, dto: UpdateCompetencyDto, ctx: TenantContext) {
    await this.findOne(id, ctx); // Verify existence & scope
    return this.prisma.competency.update({
      where: { id },
      data: dto
    });
  }

  async createRequirement(dto: CreateCompetencyRequirementDto, ctx: TenantContext) {
    // Basic verification of related entities could be executed here if needed
    return this.prisma.roleCompetencyRequirement.create({
      data: {
        ...dto,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId
      }
    });
  }

  async getPersonProfile(personId: string, query: PersonCompetencyQueryDto, ctx: TenantContext) {
    const profile = await this.prisma.personCompetency.findMany({
      where: {
        personId,
        tenantId: ctx.tenantId,
        ...(query.gapStatus ? { gapStatus: query.gapStatus } : {})
      },
      include: {
        competency: true
      }
    });
    return profile;
  }

  async assessCompetency(dto: AssessPersonCompetencyDto, ctx: TenantContext) {
    const currentRequirement = await this.prisma.personCompetency.findFirst({
      where: {
        personId: dto.personId,
        competencyId: dto.competencyId,
        tenantId: ctx.tenantId
      },
      include: {
        competency: true
      }
    });

    if (!currentRequirement) {
        throw new BadRequestException('Person does not have an active requirement configured for this Competency.');
    }

    const { numericGap, gapStatus } = this.gapService.calculateGap(dto.assessedLevel, currentRequirement.requiredLevel);

    // 1. Write the evaluation history record
    const assessment = await this.prisma.competencyAssessment.create({
      data: {
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        personId: dto.personId,
        competencyId: dto.competencyId,
        assessedLevel: dto.assessedLevel,
        requiredLevel: currentRequirement.requiredLevel,
        gapStatus,
        evidenceType: dto.evidenceType,
        assessmentNote: dto.assessmentNote,
        assessorPersonId: ctx.personId!,
        assessmentDate: new Date()
      }
    });

    // 2. Update the master canonical state
    const updatedState = await this.prisma.personCompetency.update({
      where: { id: currentRequirement.id },
      data: {
        currentLevel: dto.assessedLevel,
        gapStatus,
        lastAssessedDate: assessment.assessmentDate,
        assessorPersonId: ctx.personId!
      }
    });

    // TODO: Trigger Notification hook (Evaluator completed assessment, gap recalculation ready)

    // Non-blocking AI Recommendation logging
    if (gapStatus === 'MAJOR_GAP' || gapStatus === 'MINOR_GAP') {
      new Promise(async () => {
        try {
          const recommendation = await this.aiService.generateCompetencyRecommendation(
            currentRequirement.competency.title,
            currentRequirement.requiredLevel,
            dto.assessedLevel,
            gapStatus
          );
          if (recommendation) {
            console.log(`[AI Assessment Insights | User: ${dto.personId} | Capability: ${currentRequirement.competency.title}]\n${recommendation}`);
          }
        } catch (e) {}
      });
    }

    return { assessment, updatedState };
  }
}
