import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { Prisma, RecordStatus } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(ctx: TenantContext) {
    return this.prisma.user.findMany({
      where: { tenantId: ctx.tenantId, status: RecordStatus.ACTIVE },
      include: {
        person: {
          select: { fullName: true, employeeCode: true }
        },
        userRoles: {
          include: { role: { select: { name: true } } }
        }
      }
    });
  }

  async findOne(id: string, ctx: TenantContext) {
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId: ctx.tenantId },
      include: {
        person: true,
        userRoles: {
          include: { role: true }
        }
      }
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }

    return user;
  }

  async create(data: any, ctx: TenantContext) {
    // Check if person already has a user
    const existing = await this.prisma.user.findUnique({
      where: { personId: data.personId }
    });

    if (existing) {
      throw new BadRequestException('This employee already has a user account.');
    }

    return this.prisma.user.create({
      data: {
        ...data,
        tenantId: ctx.tenantId,
        status: RecordStatus.ACTIVE,
      }
    });
  }

  async update(id: string, data: any, ctx: TenantContext) {
    await this.findOne(id, ctx);

    return this.prisma.user.update({
      where: { id },
      data
    });
  }

  async remove(id: string, ctx: TenantContext) {
    await this.findOne(id, ctx);

    // Soft delete
    return this.prisma.user.update({
      where: { id },
      data: { status: RecordStatus.ARCHIVED, isActive: false }
    });
  }

  async assignRole(userId: string, roleId: string, ctx: TenantContext) {
    const user = await this.findOne(userId, ctx);
    
    // Create UserRole link
    return this.prisma.userRole.create({
      data: {
        tenantId: ctx.tenantId,
        userId: user.id,
        roleId: roleId,
        // scopeType: ScopeType.TENANT ... could be refined later
      }
    });
  }

  async removeRole(userRoleId: string, ctx: TenantContext) {
     return this.prisma.userRole.delete({
       where: { id: userRoleId, tenantId: ctx.tenantId }
     });
  }
}
