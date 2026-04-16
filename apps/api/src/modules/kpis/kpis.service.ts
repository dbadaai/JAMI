import { 
  Injectable, 
  NotFoundException, 
  BadRequestException 
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';
import { CreateKpiReadingDto } from './dto/create-kpi-reading.dto';
import { CreateKpiTaskDto } from './dto/create-kpi-task.dto';
import { KpiQueryDto } from './dto/kpi-query.dto';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { KpiCalculationService } from './services/kpi-calculation.service';
import { TasksService } from '../tasks/tasks.service';
import { EventService } from '../common/event.service';
import { AiService } from '../ai/ai.service';
import { Prisma, SourceModule, TaskType } from '@prisma/client';

@Injectable()
export class KpisService {
  constructor(
    private prisma: PrismaService,
    private calculationService: KpiCalculationService,
    private tasksService: TasksService,
    private eventService: EventService,
    private aiService: AiService,
  ) {}

  /**
   * Create a new KPI definition.
   */
  async create(dto: CreateKpiDto, ctx: TenantContext) {
    const { objectiveIds, ...data } = dto;
    
    const kpi = await this.prisma.kpi.create({
      data: {
        ...data,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        objectiveKpis: objectiveIds ? {
          create: objectiveIds.map(id => ({
            objectiveId: id,
            tenantId: ctx.tenantId,
          })),
        } : undefined,
      },
      include: {
        objectiveKpis: true,
      },
    });

    await this.eventService.emit({
      module: 'KPI',
      eventType: 'KPI_CREATED',
      recordId: kpi.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return kpi;
  }

  /**
   * List KPIs with advanced filtering.
   */
  async findAll(query: KpiQueryDto, ctx: TenantContext) {
    const { 
      status, 
      directionType, 
      category, 
      ownerPersonId, 
      objectiveId, 
      departmentId, 
      code,
      skip, 
      take,
      page,
      limit
    } = query;

    const resolvedTake = limit ? Number(limit) : (take ? Number(take) : 20);
    const resolvedSkip = page ? (Number(page) - 1) * resolvedTake : (skip ? Number(skip) : 0);

    const where: Prisma.KpiWhereInput = {
      tenantId: ctx.tenantId,
      deletedAt: null,
      status,
      directionType,
      category,
      ownerPersonId,
      departmentId,
      code: code ? { contains: code, mode: 'insensitive' } : undefined,
      objectiveKpis: objectiveId ? {
        some: { objectiveId }
      } : undefined,
    } as any; // Cast added to bypass lint sync issues, underlying Prisma generates this

    const [items, total] = await Promise.all([
      this.prisma.kpi.findMany({
        where: where as any,
        skip: resolvedSkip,
        take: resolvedTake,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: {
            select: { fullName: true, primaryEmail: true }
          },
          _count: {
            select: { readings: true }
          }
        }
      } as any),
      this.prisma.kpi.count({ where: where as any }),
    ]);

    return { items, total };
  }

  /**
   * Get a single KPI by ID.
   */
  async findOne(id: string, ctx: TenantContext) {
    const kpi = await this.prisma.kpi.findFirst({
      where: { id, tenantId: ctx.tenantId, deletedAt: null },
      include: {
        owner: true,
        objectiveKpis: {
          include: { objective: true }
        },
        readings: {
          take: 10,
          orderBy: { readingDate: 'desc' }
        }
      }
    } as any);

    if (!kpi) {
      throw new NotFoundException(`KPI with ID ${id} not found`);
    }

    return kpi;
  }

  /**
   * Update a KPI definition.
   */
  async update(id: string, dto: UpdateKpiDto, ctx: TenantContext) {
    // Verify existence
    await this.findOne(id, ctx);

    const kpi = await this.prisma.kpi.update({
      where: { id },
      data: {
        ...dto,
      }
    } as any);

    await this.eventService.emit({
      module: 'KPI',
      eventType: 'KPI_UPDATED',
      recordId: kpi.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return kpi;
  }

  /**
   * Soft delete a KPI.
   */
  async remove(id: string, ctx: TenantContext) {
    await this.findOne(id, ctx);

    return this.prisma.kpi.update({
      where: { id },
      data: { deletedAt: new Date() }
    } as any);
  }

  /**
   * Add a new performance reading to a KPI.
   */
  async addReading(id: string, dto: CreateKpiReadingDto, ctx: TenantContext) {
    const kpi = await this.findOne(id, ctx);

    // Calculate performance status
    const calc = this.calculationService.calculatePerformance(
      dto.actualValue,
      kpi.targetValue,
      kpi.directionType,
      kpi.warningThreshold,
      kpi.criticalThreshold
    );

    const reading = await this.prisma.kpiReading.create({
      data: {
        ...dto,
        kpiId: id,
        tenantId: ctx.tenantId,
        targetValue: kpi.targetValue,
        varianceValue: calc.varianceValue,
        variancePercent: calc.variancePercent,
        statusColor: calc.statusColor,
        enteredByPersonId: ctx.personId,
      }
    } as any);

    // Update lastReadingAt on the parent KPI
    await this.prisma.kpi.update({
      where: { id },
      data: { lastReadingAt: new Date() }
    } as any);

    // Non-blocking fire-and-forget AI insight generation
    new Promise(async () => {
      try {
        const aiResult = await this.aiService.generateKpiInsight(
          kpi.name,
          dto.actualValue,
          kpi.targetValue,
          calc.variancePercent,
          kpi.directionType
        );
        if (aiResult) {
          // Update Reading
          await this.prisma.kpiReading.update({
            where: { id: reading.id },
            data: { aiInsight: aiResult.aiInsight }
          });
          // Update parent KPI summary
          await this.prisma.kpi.update({
            where: { id: kpi.id },
            data: { aiInsightSummary: aiResult.aiInsightSummary }
          });
        }
      } catch (err) {
        // Suppress safely
      }
    });
    await this.eventService.emit({
      module: 'KPI',
      eventType: 'KPI_READING_ADDED',
      recordId: reading.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { 
        kpiId: kpi.id,
        statusColor: calc.statusColor,
        actual: dto.actualValue,
      }
    });

    return reading;
  }

  /**
   * Escalate a off-target KPI by creating a corrective task.
   */
  async createEscalationTask(id: string, dto: CreateKpiTaskDto, ctx: TenantContext) {
    const kpi = await this.findOne(id, ctx);

    // Enhance description with KPI context
    const enhancedDescription = `${dto.description || ''}\n\n[System Generated from KPI: ${kpi.name} (${kpi.code})]`.trim();

    const task = await this.tasksService.create({
      title: dto.title,
      description: enhancedDescription,
      taskType: TaskType.KPI,
      sourceModule: SourceModule.KPI,
      sourceRecordId: kpi.id,
      assignedToPersonId: dto.assignedToPersonId,
      dueDate: dto.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      priority: dto.priority || 'MEDIUM',
    }, ctx);

    // Link task to objective if the KPI is linked to one
    if (kpi.objectiveId) {
      await this.prisma.objectiveTask.create({
        data: {
          objectiveId: kpi.objectiveId,
          taskId: task.id,
          tenantId: ctx.tenantId,
        }
      } as any);
    }

    await this.eventService.emit({
      module: 'KPI',
      eventType: 'KPI_TASK_CREATED',
      recordId: kpi.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { taskId: task.id }
    });

    return task;
  }
}
