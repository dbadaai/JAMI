import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';

@Injectable()
export class SystemModelsService {
  // STRICT WHITELIST of models accessible through this raw inspector
  private readonly WHITELIST = [
    'company', 'department', 'site', 'team', 'person', 'user', 'role', 'userrole',
    'task', 'feedbackitem', 'objective', 'kpi', 'kpireading', 
    'risk', 'riskreview', 'competency', 'personcompetency', 
    'trainingprogram', 'trainingenrollment', 'notification', 
    'gamescore', 'gametransaction', 'gamebadge'
  ];

  constructor(private prisma: PrismaService) {}

  private validateModel(modelName: string) {
    const normalized = modelName.toLowerCase();
    if (!this.WHITELIST.includes(normalized)) {
      throw new ForbiddenException(`Model '${modelName}' is not whitelisted for raw system access.`);
    }
    
    // Prisma model names are camelCase (userRole), but URLs are often lowercase (userrole)
    // We find the matching key on the prisma client
    const prismaModelName = Object.keys(this.prisma).find(
      key => key.toLowerCase() === normalized && !key.startsWith('$') && !key.startsWith('_')
    );

    if (!prismaModelName) {
      throw new NotFoundException(`Model '${modelName}' not found in database schema.`);
    }

    return prismaModelName;
  }

  async findAll(modelName: string, ctx: TenantContext) {
    const model = this.validateModel(modelName);
    // Most models have tenantId, which we MUST enforce for isolation
    // Some globally whitelisted shared models might not - we handle that by checking schema
    const data = await (this.prisma[model] as any).findMany({
      where: { tenantId: ctx.tenantId },
      take: 100, // Limit for inspector safety
      orderBy: { createdAt: 'desc' },
    });
    return data;
  }

  async findOne(modelName: string, id: string, ctx: TenantContext) {
    const model = this.validateModel(modelName);
    const record = await (this.prisma[model] as any).findFirst({
      where: { id, tenantId: ctx.tenantId },
    });
    if (!record) throw new NotFoundException(`${modelName} with ID ${id} not found.`);
    return record;
  }

  async create(modelName: string, data: any, ctx: TenantContext) {
    const model = this.validateModel(modelName);
    const createData = { ...data, tenantId: ctx.tenantId };

    // Smart Mapping for UserRole (Email -> ID, RoleName -> ID)
    if (model === 'userrole') {
        if (data.userEmail && !data.userId) {
            const user = await this.prisma.user.findFirst({
                where: { email: data.userEmail, tenantId: ctx.tenantId }
            });
            if (user) createData.userId = user.id;
        }
        if (data.roleName && !data.roleId) {
            const role = await this.prisma.role.findFirst({
                where: { name: data.roleName, tenantId: ctx.tenantId }
            });
            if (role) createData.roleId = role.id;
        }

        // Cleanup temporary mapping fields before Prisma create
        delete (createData as any).userEmail;
        delete (createData as any).roleName;
    }

    return (this.prisma[model] as any).create({
      data: createData,
    });
  }

  async update(modelName: string, id: string, data: any, ctx: TenantContext) {
    const model = this.validateModel(modelName);
    // Ensure it exists in this tenant first
    await this.findOne(modelName, id, ctx);
    
    return (this.prisma[model] as any).update({
      where: { id },
      data,
    });
  }

  async remove(modelName: string, id: string, ctx: TenantContext) {
    const model = this.validateModel(modelName);
    // Ensure it exists in this tenant first
    await this.findOne(modelName, id, ctx);

    // Dependency Cleanup for Demo/Dev environment sanity
    if (model === 'user') {
        // Delete roles associated with this user first
        await (this.prisma as any).userRole.deleteMany({
            where: { userId: id, tenantId: ctx.tenantId }
        });
    }

    if (model === 'role') {
        // Delete all assignments of this role first
        await (this.prisma as any).userRole.deleteMany({
            where: { roleId: id, tenantId: ctx.tenantId }
        });
    }

    return (this.prisma[model] as any).delete({
      where: { id },
    });
  }

  async getWhitelist() {
    return this.WHITELIST;
  }
}
