import { 
  Injectable, 
  NotFoundException, 
  BadRequestException 
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { TaskStatus, TaskPriority, TaskType, Prisma, SourceModule } from '@prisma/client';
import { EventService } from '../common/event.service';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private eventService: EventService,
  ) {}

  /**
   * Create a new task within the tenant context.
   */
  async create(dto: CreateTaskDto, ctx: TenantContext) {
    // Defensive check
    const assignee = await this.prisma.person.findFirst({
      where: { id: dto.assignedToPersonId, tenantId: ctx.tenantId }
    });
    if (!assignee) {
      throw new BadRequestException(`Assigned Person with ID ${dto.assignedToPersonId} not found in this tenant.`);
    }

    try {
      const task = await this.prisma.task.create({
        data: {
          title: dto.title,
          description: dto.description || null,
          taskType: dto.taskType || TaskType.GENERAL,
          sourceModule: dto.sourceModule as SourceModule || SourceModule.TASK,
          sourceRecordId: dto.sourceRecordId || null,
          assignedToPersonId: dto.assignedToPersonId,
          assignedByPersonId: dto.assignedByPersonId || null,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
          priority: dto.priority || TaskPriority.MEDIUM,
          approvalRequired: dto.approvalRequired || false,
          tenantId: ctx.tenantId,
          companyId: ctx.companyId,
          ownerPersonId: ctx.personId || null, 
        },
      });

      // Notify assigned person on creation via event emission
      await this.eventService.emit({
        module: 'TASK',
        eventType: 'TASK_CREATED',
        recordId: task.id,
        personId: ctx.personId,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
      });

      return task;
    } catch (error) {
      console.error('[TasksService] CRITICAL Error creating task:', error);
      throw error;
    }
  }

  /**
   * List tasks with pagination and advanced filtering.
   */
  async findAll(query: TaskQueryDto, ctx: TenantContext) {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      status, 
      priority, 
      overdueOnly, 
      myTasksOnly,
      assignedToPersonId,
      departmentId,
      siteId,
      dueBefore,
      dueAfter
    } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      tenantId: ctx.tenantId,
      deletedAt: null,
    };

    if (ctx.companyId) {
      where.companyId = ctx.companyId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedToPersonId) where.assignedToPersonId = assignedToPersonId;
    if (departmentId) where.departmentId = departmentId;
    if (siteId) where.siteId = siteId;

    if (dueBefore || dueAfter) {
      where.dueDate = {};
      if (dueBefore) where.dueDate.lt = new Date(dueBefore);
      if (dueAfter) where.dueDate.gt = new Date(dueAfter);
    }

    if (overdueOnly) {
      where.dueDate = {
        ...(where.dueDate as Prisma.DateTimeFilter),
        lt: new Date(),
      };
      where.status = { notIn: [TaskStatus.COMPLETED, TaskStatus.CLOSED, TaskStatus.CANCELLED] };
    }

    if (myTasksOnly) {
      where.assignedToPersonId = ctx.personId;
    }

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          assignedTo: { select: { id: true, fullName: true, primaryEmail: true } },
          ownerPerson: { select: { id: true, fullName: true } },
        },
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, ctx: TenantContext) {
    const task = await this.prisma.task.findFirst({
      where: {
        id,
        tenantId: ctx.tenantId,
        deletedAt: null,
      },
      include: {
        assignedTo: true,
        ownerPerson: true,
      }
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  async update(id: string, dto: UpdateTaskDto, ctx: TenantContext) {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        updatedAt: new Date(),
      },
    });

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_UPDATED',
      recordId: task.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return task;
  }

  async updateStatus(id: string, status: TaskStatus, ctx: TenantContext) {
    const task = await this.prisma.task.update({
      where: { id },
      data: { status, updatedAt: new Date() },
    });

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_STATUS_CHANGED',
      recordId: task.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return task;
  }

  async updateProgress(id: string, completionPercent: number, ctx: TenantContext) {
    const task = await this.prisma.task.update({
      where: { id },
      data: { completionPercent, updatedAt: new Date() },
    });

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_PROGRESS_CHANGED',
      recordId: task.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return task;
  }

  async complete(id: string, ctx: TenantContext) {
    const task = await this.findOne(id, ctx);

    const data: Prisma.TaskUpdateInput = { updatedAt: new Date() };

    if (task.approvalRequired) {
      data.status = TaskStatus.IN_PROGRESS; 
      data.reviewStatus = 'PENDING_REVIEW';
    } else {
      data.status = TaskStatus.COMPLETED;
      data.completedAt = new Date();
      data.completionPercent = 100;
    }

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data,
    });

    // TODO: Gamification Hook
    // await this.gamificationEngineService.processEvent(
    //   GameEventType.TASK_COMPLETED,
    //   'TASK',
    //   ctx.personId,
    //   updatedTask.id,
    //   `Completed task: ${updatedTask.title}`,
    //   ctx
    // );

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_COMPLETED',
      recordId: updatedTask.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return updatedTask;
  }

  async close(id: string, ctx: TenantContext) {
    const task = await this.findOne(id, ctx);

    if (task.status !== TaskStatus.COMPLETED && task.reviewStatus !== 'PENDING_REVIEW') {
      throw new BadRequestException('Task must be COMPLETED or PENDING_REVIEW to be closed.');
    }

    const closedTask = await this.prisma.task.update({
      where: { id },
      data: {
        status: TaskStatus.CLOSED,
        closedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_CLOSED',
      recordId: closedTask.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return closedTask;
  }

  async reassign(id: string, newAssigneeId: string, ctx: TenantContext) {
    const task = await this.prisma.task.update({
      where: { id },
      data: { 
        assignedToPersonId: newAssigneeId,
        updatedAt: new Date(),
      },
    });

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_REASSIGNED',
      recordId: task.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { newAssigneeId }
    });

    return task;
  }

  async remove(id: string, ctx: TenantContext) {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    await this.eventService.emit({
      module: 'TASK',
      eventType: 'TASK_DELETED',
      recordId: task.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return task;
  }
}
