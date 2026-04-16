import { 
  Controller, 
  Get, 
  Post, 
  Patch, 
  Param, 
  Query, 
  ParseUUIDPipe, 
  HttpCode, 
  HttpStatus,
  UseGuards
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { SourceModule, NotificationPriority } from '@prisma/client';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('Notifications')
@ApiHeader({ name: 'x-tenant-id', required: true, description: 'Development tenant context ID' })
@ApiHeader({ name: 'x-person-id', required: true, description: 'Development person context ID' })
@Controller({ path: 'notifications', version: '1' })
@UseGuards(JamiAuthGuard)
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'List notifications for the current user' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'isRead', required: false, type: Boolean })
  @ApiQuery({ name: 'moduleCode', enum: SourceModule, required: false })
  @ApiQuery({ name: 'priority', enum: NotificationPriority, required: false })
  findAll(
    @GetTenantContext() ctx: TenantContext,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isRead') isRead?: boolean,
    @Query('moduleCode') moduleCode?: SourceModule,
    @Query('priority') priority?: NotificationPriority,
  ) {
    return this.service.listForCurrentUser(ctx, { 
      page: page ? +page : undefined, 
      limit: limit ? +limit : undefined, 
      isRead, 
      moduleCode, 
      priority 
    });
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count for the current user' })
  getUnreadCount(@GetTenantContext() ctx: TenantContext) {
    return this.service.getUnreadCount(ctx);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a specific notification as read' })
  @ApiResponse({ status: 200, description: 'The notification was marked as read.' })
  markRead(
    @Param('id', ParseUUIDPipe) id: string,
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.service.markAsRead(id, ctx);
  }

  @Post('mark-all-read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark all unread notifications as read for the current user' })
  markAllRead(@GetTenantContext() ctx: TenantContext) {
    return this.service.markAllAsRead(ctx);
  }
}
