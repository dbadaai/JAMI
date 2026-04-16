import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { RecordStatus } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll(ctx: TenantContext) {
    return this.prisma.role.findMany({
      where: {
        tenantId: ctx.tenantId,
        status: RecordStatus.ACTIVE,
      }
    });
  }
}
