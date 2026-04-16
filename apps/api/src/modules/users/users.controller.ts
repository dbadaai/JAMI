import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  UseGuards 
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
import { GetTenantContext, TenantContext } from '../../common/decorators/tenant-context.decorator';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Security')
@Controller({ path: 'users', version: '1' })
@UseGuards(JamiAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'List all users in the tenant' })
  findAll(@GetTenantContext() ctx: TenantContext) {
    return this.usersService.findAll(ctx);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user details' })
  findOne(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.usersService.findOne(id, ctx);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new user linked to a person' })
  create(@Body() data: any, @GetTenantContext() ctx: TenantContext) {
    return this.usersService.create(data, ctx);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user settings' })
  update(@Param('id') id: string, @Body() data: any, @GetTenantContext() ctx: TenantContext) {
    return this.usersService.update(id, data, ctx);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete user' })
  remove(@Param('id') id: string, @GetTenantContext() ctx: TenantContext) {
    return this.usersService.remove(id, ctx);
  }

  @Post(':id/roles')
  @ApiOperation({ summary: 'Assign role to user' })
  assignRole(
    @Param('id') userId: string, 
    @Body('roleId') roleId: string, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.usersService.assignRole(userId, roleId, ctx);
  }

  @Delete('roles/:userRoleId')
  @ApiOperation({ summary: 'Remove role from user' })
  removeRole(
    @Param('userRoleId') userRoleId: string, 
    @GetTenantContext() ctx: TenantContext
  ) {
    return this.usersService.removeRole(userRoleId, ctx);
  }
}
