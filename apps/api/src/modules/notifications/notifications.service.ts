import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { 
  NotificationType, 
  NotificationPriority, 
  SourceModule, 
  Prisma 
} from '@prisma/client';

export interface CreateNotificationParams {
  tenantId: string;
  companyId: string;
  recipientPersonId: string;
  moduleCode: SourceModule;
  recordId: string;
  notificationType: NotificationType;
  title: string;
  message: string;
  priority?: NotificationPriority;
}

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Internal method to create a persistent notification.
   * Enforces recipient security check in the calling logic.
   */
  async createNotification(params: CreateNotificationParams) {
    return this.prisma.notification.create({
      data: {
        tenantId: params.tenantId,
        companyId: params.companyId,
        recipientPersonId: params.recipientPersonId,
        moduleCode: params.moduleCode,
        recordId: params.recordId,
        notificationType: params.notificationType,
        title: params.title,
        message: params.message,
        priority: params.priority || NotificationPriority.MEDIUM,
      },
    });
  }

  /**
   * List notifications for the current authenticated person.
   */
  async listForCurrentUser(
    ctx: TenantContext,
    params: { page?: number; limit?: number; isRead?: boolean; moduleCode?: SourceModule; priority?: NotificationPriority; }
  ) {
    const { page = 1, limit = 10, isRead, moduleCode, priority } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.NotificationWhereInput = {
      tenantId: ctx.tenantId,
      recipientPersonId: ctx.personId,
    };

    if (ctx.companyId) where.companyId = ctx.companyId;
    if (isRead !== undefined) where.isRead = isRead;
    if (moduleCode) where.moduleCode = moduleCode;
    if (priority) where.priority = priority;

    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { sentAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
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
   * Get unread notification count for the current person.
   */
  async getUnreadCount(ctx: TenantContext) {
    const where: Prisma.NotificationWhereInput = {
      tenantId: ctx.tenantId,
      recipientPersonId: ctx.personId,
      isRead: false,
    };

    if (ctx.companyId) where.companyId = ctx.companyId;

    const count = await this.prisma.notification.count({ where });
    return { count };
  }

  /**
   * Mark a single notification as read.
   */
  async markAsRead(id: string, ctx: TenantContext) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id,
        tenantId: ctx.tenantId,
        recipientPersonId: ctx.personId,
      },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found.`);
    }

    return this.prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  /**
   * Mark all notifications as read for the current person.
   */
  async markAllAsRead(ctx: TenantContext) {
    const where: Prisma.NotificationWhereInput = {
      tenantId: ctx.tenantId,
      recipientPersonId: ctx.personId,
      isRead: false,
    };

    if (ctx.companyId) where.companyId = ctx.companyId;

    const update = await this.prisma.notification.updateMany({
      where,
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return { count: update.count };
  }
}
