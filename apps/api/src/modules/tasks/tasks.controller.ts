import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query, 
  ParseUUIDPipe, 
  HttpStatus, 
  HttpCode,
  UseGuards
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiHeader, 
  ApiQuery, 
  ApiResponse 
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { GetTenantContext } from '../../common/decorators/tenant-context.decorator';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';

@ApiTags('Tasks')
@ApiHeader({ name: 'x-tenant-id', required: true, description: 'Development tenant context ID' })
@ApiHeader({ name: 'x-company-id', required: false, description: 'Optional company context ID' })
@Controller({ path: 'tasks', version: '1' })
@UseGuards(JamiAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({ status: 201, description: 'The task has been successfully created.' })
  create(@Body() dto: CreateTaskDto, @GetTenantContext() ctx: TenantContext) {
    return this.tasksService.create(dto, ctx);
  }

  @Get()
  @ApiOperation({ summary: 'List tasks with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'The list of tasks.' })
  findAll(@Query() query: TaskQueryDto, @GetTenantContext() ctx: TenantContext) {
    return this.tasksService.findAll(query, ctx);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single task by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
    return this.tasksService.findOne(id, ctx);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update editable task fields' })
  update(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: UpdateTaskDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.tasksService.update(id, dto, ctx);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update task status only' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: UpdateTaskStatusDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.tasksService.updateStatus(id, dto.status, ctx);
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: 'Update task completion percentage' })
  updateProgress(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() dto: UpdateTaskProgressDto, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.tasksService.updateProgress(id, dto.completionPercent, ctx);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark task as completed or submit for review' })
  complete(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
    return this.tasksService.complete(id, ctx);
  }

  @Post(':id/close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Close a completed or reviewed task' })
  close(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
    return this.tasksService.close(id, ctx);
  }

  @Post(':id/reassign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reassign task to another person' })
  @ApiQuery({ name: 'personId', required: true, description: 'The person to assign to' })
  reassign(
    @Param('id', ParseUUIDPipe) id: string, 
    @Query('personId', ParseUUIDPipe) personId: string, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.tasksService.reassign(id, personId, ctx);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a task' })
  remove(@Param('id', ParseUUIDPipe) id: string, @GetTenantContext() ctx: TenantContext) {
    return this.tasksService.remove(id, ctx);
  }
}
