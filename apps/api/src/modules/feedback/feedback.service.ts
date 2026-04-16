import { 
  Injectable, 
  NotFoundException, 
  BadRequestException 
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { FeedbackQueryDto } from './dto/feedback-query.dto';
import { MarkDuplicateDto } from './dto/mark-duplicate.dto';
import { CreateFeedbackTaskDto } from './dto/create-feedback-task.dto';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { 
  ReviewStatus, 
  ResolutionType, 
  Prisma, 
  SourceModule,
  TaskType
} from '@prisma/client';
import { EventService } from '../common/event.service';
import { TasksService } from '../tasks/tasks.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class FeedbackService {
  constructor(
    private prisma: PrismaService,
    private eventService: EventService,
    private tasksService: TasksService,
    private aiService: AiService,
  ) {}

  /**
   * Create a new feedback item.
   * Default status: PENDING_REVIEW.
   */
  async create(dto: CreateFeedbackDto, ctx: TenantContext) {
    const feedback = await this.prisma.feedbackItem.create({
      data: {
        ...dto,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        submittedByPersonId: ctx.personId, // Using context as submittor if internal
        reviewStatus: ReviewStatus.PENDING_REVIEW,
      },
    });
    // TODO: Gamification Hook
    // await this.gamificationEngineService.processEvent(
    //   GameEventType.FEEDBACK_SUBMITTED,
    //   'FEEDBACK',
    //   ctx.personId,
    //   feedback.id,
    //   `Submitted feedback: ${feedback.title}`,
    //   ctx
    // );

    
    // Non-blocking fire-and-forget AI payload processing
    new Promise(async () => {
      try {
        const aiResult = await this.aiService.generateFeedbackAnalysis(feedback.title, feedback.description);
        if (aiResult) {
          await this.prisma.feedbackItem.update({
            where: { id: feedback.id },
            data: {
              aiCategory: aiResult.aiCategory,
              aiSummary: aiResult.aiSummary,
              sentiment: aiResult.sentiment
            }
          });
        }
      } catch (err) {
        // Suppress safely if AI completely traps out of wrapper boundaries
      }
    });
    
    // TODO Notification: Notify reviewers about new feedback
    
    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_CREATED',
      recordId: feedback.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return feedback;
  }

  /**
   * List feedback items with advanced filtering and pagination.
   */
  async findAll(query: FeedbackQueryDto, ctx: TenantContext) {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      feedbackType, 
      reviewStatus, 
      severity,
      submittedByPersonId,
      reviewerPersonId,
      departmentId,
      siteId,
      duplicateFlag
    } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.FeedbackItemWhereInput = {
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

    if (feedbackType) where.feedbackType = feedbackType;
    if (reviewStatus) where.reviewStatus = reviewStatus;
    if (severity) where.severity = severity;
    if (submittedByPersonId) where.submittedByPersonId = submittedByPersonId;
    if (reviewerPersonId) where.reviewerPersonId = reviewerPersonId;
    if (departmentId) where.departmentId = departmentId;
    if (siteId) where.siteId = siteId;
    if (duplicateFlag !== undefined) where.duplicateFlag = duplicateFlag;

    const [items, total] = await Promise.all([
      this.prisma.feedbackItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          submittedBy: { select: { id: true, fullName: true } },
          reviewer: { select: { id: true, fullName: true } },
        },
      }),
      this.prisma.feedbackItem.count({ where }),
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

  /**
   * Fetch a single feedback item by ID.
   */
  async findOne(id: string, ctx: TenantContext) {
    const feedback = await this.prisma.feedbackItem.findFirst({
      where: {
        id,
        tenantId: ctx.tenantId,
        deletedAt: null,
      },
      include: {
        submittedBy: true,
        reviewer: true,
        duplicateOf: { select: { id: true, title: true } },
        duplicates: { select: { id: true, title: true } },
      },
    });

    if (!feedback) {
      throw new NotFoundException(`Feedback item with ID ${id} not found`);
    }

    return feedback;
  }

  /**
   * Update editable feedback fields.
   */
  async update(id: string, dto: UpdateFeedbackDto, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const feedback = await this.prisma.feedbackItem.update({
      where: { id },
      data: {
        ...dto,
        updatedAt: new Date(),
      },
    });

    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_UPDATED',
      recordId: feedback.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return feedback;
  }

  /**
   * Explicitly update the review status of a feedback item.
   */
  async updateStatus(id: string, status: ReviewStatus, ctx: TenantContext) {
    await this.findOne(id, ctx);
    
    const feedback = await this.prisma.feedbackItem.update({
      where: { id },
      data: { 
        reviewStatus: status, 
        updatedAt: new Date() 
      },
    });

    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_STATUS_CHANGED',
      recordId: feedback.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { newStatus: status }
    });

    return feedback;
  }

  /**
   * Resolve a feedback item with a final resolution type.
   */
  async resolve(id: string, resolutionType: ResolutionType, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const feedback = await this.prisma.feedbackItem.update({
      where: { id },
      data: {
        reviewStatus: ReviewStatus.RESOLVED,
        resolutionType,
        resolvedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // TODO Notification: Notify submitter about resolution
    
    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_RESOLVED',
      recordId: feedback.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { resolutionType }
    });

    return feedback;
  }

  /**
   * Mark feedback as a duplicate of an existing record.
   */
  async markDuplicate(id: string, dto: MarkDuplicateDto, ctx: TenantContext) {
    const feedback = await this.findOne(id, ctx);

    if (feedback.reviewStatus === ReviewStatus.CLOSED || feedback.reviewStatus === ReviewStatus.RESOLVED) {
       throw new BadRequestException('Cannot mark closed or resolved feedback as duplicate.');
    }

    const updated = await this.prisma.feedbackItem.update({
      where: { id },
      data: {
        duplicateFlag: true,
        duplicateOfFeedbackId: dto.duplicateOfFeedbackId,
        reviewStatus: ReviewStatus.DUPLICATE,
        resolutionType: ResolutionType.DUPLICATE,
        updatedAt: new Date(),
      },
    });

    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_MARKED_DUPLICATE',
      recordId: updated.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return updated;
  }

  /**
   * Escalation: Create a task from this feedback item.
   * Traceable via sourceModule and sourceRecordId.
   */
  async createTask(id: string, dto: CreateFeedbackTaskDto, ctx: TenantContext) {
    const feedback = await this.findOne(id, ctx);

    if (feedback.duplicateFlag) {
      throw new BadRequestException('Cannot create a task from a duplicate feedback item.');
    }

    // Call TasksService directly
    const task = await this.tasksService.create({
      title: dto.title,
      description: `Task escalated from Feedback: ${feedback.title}\n\nFeedback Description: ${feedback.description}`,
      assignedToPersonId: dto.assignedToPersonId,
      dueDate: dto.dueDate,
      priority: dto.priority,
      taskType: TaskType.IMPROVEMENT,
      sourceModule: SourceModule.FEEDBACK,
      sourceRecordId: feedback.id,
    }, ctx);

    // Transition status to ACTION_REQUIRED if it was pending
    if (feedback.reviewStatus === ReviewStatus.PENDING_REVIEW) {
      await this.prisma.feedbackItem.update({
        where: { id },
        data: { 
          reviewStatus: ReviewStatus.ACTION_REQUIRED,
          updatedAt: new Date()
        },
      });
    }

    // TODO Notification: Notify assignee about task created from feedback

    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_TASK_CREATED',
      recordId: feedback.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      metadata: { taskId: task.id }
    });

    return { task, feedbackId: feedback.id };
  }

  /**
   * Soft delete feedback item.
   */
  async remove(id: string, ctx: TenantContext) {
    await this.findOne(id, ctx);

    const feedback = await this.prisma.feedbackItem.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    this.eventService.emit({
      module: 'FEEDBACK',
      eventType: 'FEEDBACK_DELETED',
      recordId: feedback.id,
      personId: ctx.personId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
    });

    return feedback;
  }
}
