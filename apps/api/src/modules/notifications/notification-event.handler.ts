import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { EventService, JamiEvent } from '../common/event.service';
import { NotificationsService } from './notifications.service';
import { 
  NotificationType, 
  NotificationPriority, 
  SourceModule, 
  TaskStatus 
} from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class NotificationEventHandler implements OnModuleInit {
  private readonly logger = new Logger(NotificationEventHandler.name);

  constructor(
    private readonly eventService: EventService,
    private readonly notificationsService: NotificationsService,
    private readonly prisma: PrismaService,
  ) {}

  onModuleInit() {
    this.eventService.subscribe(this.handleEvent.bind(this));
    this.logger.log('NotificationEventHandler subscribed to system events.');
  }

  /**
   * Main entry point for processing system events and generating notifications.
   */
  private async handleEvent(event: JamiEvent) {
    if (event.module === 'TASK') {
      await this.processTaskEvent(event);
    }
  }

  private async processTaskEvent(event: JamiEvent) {
    // Fetch the task and context for notification generation
    const task = await this.prisma.task.findUnique({
      where: { id: event.recordId },
      include: {
        assignedTo: { select: { id: true, fullName: true } },
        ownerPerson: { select: { id: true, fullName: true } },
      },
    });

    if (!task) return;

    const actorId = event.personId;

    switch (event.eventType) {
      case 'TASK_CREATED':
        // Notify assignedToPersonId
        await this.notifyIfApplicable({
          event,
          recipientId: task.assignedToPersonId,
          actorId,
          type: NotificationType.TASK_ASSIGNED,
          title: 'New task assigned',
          message: `You have been assigned a new task: ${task.title}`,
          priority: NotificationPriority.MEDIUM,
        });
        break;

      case 'TASK_UPDATED':
      case 'TASK_STATUS_CHANGED':
      case 'TASK_PROGRESS_CHANGED':
        // Notify assignedToPersonId if actor is different
        await this.notifyIfApplicable({
          event,
          recipientId: task.assignedToPersonId,
          actorId,
          type: NotificationType.TASK_UPDATED,
          title: 'Task updated',
          message: `A task assigned to you was updated: ${task.title}`,
          priority: NotificationPriority.LOW,
        });
        break;

      case 'TASK_COMPLETED':
        // Rule: If owner exists and differs from actor, notify owner
        if (task.ownerPersonId && task.ownerPersonId !== actorId) {
          await this.notificationsService.createNotification({
            tenantId: event.tenantId,
            companyId: event.companyId,
            recipientPersonId: task.ownerPersonId,
            moduleCode: SourceModule.TASK,
            recordId: task.id,
            notificationType: NotificationType.TASK_COMPLETED,
            title: 'Task completed',
            message: `Task completed: ${task.title}`,
            priority: NotificationPriority.MEDIUM,
          });
        }
        
        // If approval required, a specialized notification can be sent
        if (task.approvalRequired && task.ownerPersonId && task.ownerPersonId !== actorId) {
          await this.notificationsService.createNotification({
            tenantId: event.tenantId,
            companyId: event.companyId,
            recipientPersonId: task.ownerPersonId,
            moduleCode: SourceModule.TASK,
            recordId: task.id,
            notificationType: NotificationType.TASK_PENDING_REVIEW,
            title: 'Task pending review',
            message: `A task is pending your review: ${task.title}`,
            priority: NotificationPriority.HIGH,
          });
        }
        break;

      case 'TASK_CLOSED':
        // Notify assignedToPersonId
        await this.notifyIfApplicable({
          event,
          recipientId: task.assignedToPersonId,
          actorId,
          type: NotificationType.TASK_CLOSED,
          title: 'Task closed',
          message: `Task closed: ${task.title}`,
          priority: NotificationPriority.LOW,
        });
        break;

      case 'TASK_REASSIGNED':
        // Notify new assigned person
        await this.notifyIfApplicable({
          event,
          recipientId: task.assignedToPersonId,
          actorId,
          type: NotificationType.TASK_REASSIGNED,
          title: 'Task reassigned to you',
          message: `A task has been reassigned to you: ${task.title}`,
          priority: NotificationPriority.MEDIUM,
        });
        break;
    }
  }

  /**
   * Unified helper to enforce "no self-notification" rule.
   */
  private async notifyIfApplicable(params: {
    event: JamiEvent;
    recipientId: string;
    actorId?: string;
    type: NotificationType;
    title: string;
    message: string;
    priority: NotificationPriority;
  }) {
    // Avoid noise: Do NOT send notification if actor is the recipient
    if (params.actorId === params.recipientId) {
      return;
    }

    await this.notificationsService.createNotification({
      tenantId: params.event.tenantId,
      companyId: params.event.companyId,
      recipientPersonId: params.recipientId,
      moduleCode: SourceModule.TASK,
      recordId: params.event.recordId,
      notificationType: params.type,
      title: params.title,
      message: params.message,
      priority: params.priority,
    });
  }
}
