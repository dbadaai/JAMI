import { 
  Injectable, 
  NotFoundException, 
  BadRequestException 
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateObjectiveDto } from './dto/create-objective.dto';
import { UpdateObjectiveDto } from './dto/update-objective.dto';
import { UpdateObjectiveProgressDto } from './dto/update-objective-progress.dto';
import { CreateObjectiveReviewDto } from './dto/create-objective-review.dto';
import { ObjectiveQueryDto } from './dto/objective-query.dto';
import { LinkObjectiveKpiDto, LinkObjectiveTaskDto } from './dto/link-objective.dto';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { EventService } from '../common/event.service';
import { Prisma, ObjectiveStatus, ObjectiveReviewStatus } from '@prisma/client';

@Injectable()
export class ObjectivesService {
  constructor(
    private prisma: PrismaService,
    private eventService: EventService,
  ) {}

  /**
   * Create a new Objective.
   */
  async create(dto: CreateObjectiveDto, ctx: TenantContext) {
    // Defensive check: Ensure owner person exists
    const owner = await this.prisma.person.findUnique({
      where: { id: dto.ownerPersonId, tenantId: ctx.tenantId }
    });
    if (!owner) {
      throw new BadRequestException(`Owner Person with ID ${dto.ownerPersonId} not found in this tenant.`);
    }

    const objective = await (this.prisma.objective as any).create({
      data: {
        ...dto,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        status: ObjectiveStatus.OPEN,
        reviewStatus: ObjectiveReviewStatus.NOT_STARTED,
      },
    });

    await this.eventService.emit({
      module: 'OBJECTIVE',
      eventType: 'OBJECTIVE_CREATED',
      recordId: objective.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return objective;
  }

  /**
   * List objectives with comprehensive filtering.
   */
  async findAll(query: ObjectiveQueryDto, ctx: TenantContext) {
    const { 
      status, 
      objectiveType, 
      levelType, 
      reviewStatus, 
      ownerPersonId, 
      parentObjectiveId, 
      departmentId, 
      title,
      skip, 
      take,
      page,
      limit
    } = query;

    const resolvedTake = limit ? Number(limit) : (take ? Number(take) : 20);
    const resolvedSkip = page ? (Number(page) - 1) * resolvedTake : (skip ? Number(skip) : 0);

    const where: Prisma.ObjectiveWhereInput = {
      tenantId: ctx.tenantId,
      deletedAt: null,
      status,
      objectiveType,
      levelType,
      reviewStatus,
      ownerPersonId,
      parentObjectiveId,
      departmentId,
      title: title ? { contains: title, mode: 'insensitive' } : undefined,
    } as any;

    const [items, total] = await Promise.all([
      (this.prisma.objective as any).findMany({
        where,
        skip: resolvedSkip,
        take: resolvedTake,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: {
            select: { fullName: true }
          },
          _count: {
            select: { childObjectives: true, kpis: true, objectiveTasks: true }
          }
        }
      }),
      (this.prisma.objective as any).count({ where }),
    ]);

    return { items, total };
  }

  /**
   * Get objective by ID with hierarchy and metrics.
   */
  async findOne(id: string, ctx: TenantContext) {
    const objective = await (this.prisma.objective as any).findFirst({
      where: { id, tenantId: ctx.tenantId, deletedAt: null },
      include: {
        owner: true,
        sponsor: true,
        parentObjective: true,
        childObjectives: {
          where: { deletedAt: null },
          take: 5
        },
        reviews: {
          orderBy: { reviewDate: 'desc' },
          take: 5
        },
        objectiveKpis: {
          include: { kpi: true }
        },
        objectiveTasks: {
          include: { task: true }
        }
      }
    });

    if (!objective) {
      throw new NotFoundException(`Objective with ID ${id} not found`);
    }

    return objective;
  }

  /**
   * Update strategic objective configuration.
   */
  async update(id: string, dto: UpdateObjectiveDto, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const objective = await (this.prisma.objective as any).update({
      where: { id },
      data: {
        ...dto,
      }
    });

    await this.eventService.emit({
      module: 'OBJECTIVE',
      eventType: 'OBJECTIVE_UPDATED',
      recordId: objective.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return objective;
  }

  /**
   * Quick progress and review status update.
   */
  async updateProgress(id: string, dto: UpdateObjectiveProgressDto, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const objective = await (this.prisma.objective as any).update({
      where: { id },
      data: {
        progressPercent: dto.progressPercent,
        reviewStatus: dto.reviewStatus,
      }
    });

    await this.eventService.emit({
      module: 'OBJECTIVE',
      eventType: 'OBJECTIVE_PROGRESS_UPDATED',
      recordId: objective.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { 
        progress: dto.progressPercent, 
        reviewStatus: dto.reviewStatus,
        reason: dto.reason 
      }
    });

    return objective;
  }

  /**
   * Add a detailed strategic review snapshot.
   */
  async addReview(id: string, dto: CreateObjectiveReviewDto, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const [review, updatedObjective] = await this.prisma.$transaction([
      (this.prisma.objectiveReview as any).create({
        data: {
          ...dto,
          objectiveId: id,
          tenantId: ctx.tenantId,
          reviewedByPersonId: ctx.personId,
        }
      }),
      (this.prisma.objective as any).update({
        where: { id },
        data: {
          progressPercent: dto.progressPercent,
          reviewStatus: dto.reviewStatus,
        }
      })
    ]);

    await this.eventService.emit({
      module: 'OBJECTIVE',
      eventType: 'OBJECTIVE_REVIEWED',
      recordId: review.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { 
        objectiveId: id,
        status: dto.reviewStatus,
        progress: dto.progressPercent 
      }
    });

    return review;
  }

  /**
   * Soft delete objective.
   */
  async remove(id: string, ctx: TenantContext) {
    await this.findOne(id, ctx);

    return (this.prisma.objective as any).update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }

  /**
   * Link a KPI to this objective.
   */
  async linkKpi(id: string, dto: LinkObjectiveKpiDto, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const link = await (this.prisma.objectiveKpi as any).create({
      data: {
        objectiveId: id,
        kpiId: dto.kpiId,
        tenantId: ctx.tenantId,
      }
    });

    await this.eventService.emit({
      module: 'OBJECTIVE',
      eventType: 'OBJECTIVE_KPI_LINKED',
      recordId: id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { kpiId: dto.kpiId }
    });

    return link;
  }

  /**
   * Link an existing task to this objective.
   */
  async linkTask(id: string, dto: LinkObjectiveTaskDto, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const link = await (this.prisma.objectiveTask as any).create({
      data: {
        objectiveId: id,
        taskId: dto.taskId,
        tenantId: ctx.tenantId,
      }
    });

    await this.eventService.emit({
      module: 'OBJECTIVE',
      eventType: 'OBJECTIVE_TASK_LINKED',
      recordId: id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { taskId: dto.taskId }
    });

    return link;
  }
}
