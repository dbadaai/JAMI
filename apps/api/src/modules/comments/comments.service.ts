import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { SourceModule } from '@prisma/client';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new comment linked to a specific record and module.
   */
  async create(dto: CreateCommentDto, ctx: TenantContext) {
    // TODO: Verify the record exists (e.g., if moduleCode is TASK, check task exists)
    // For now, only recording the metadata as requested.
    
    return this.prisma.comment.create({
      data: {
        commentText: dto.commentText,
        moduleCode: dto.moduleCode,
        recordId: dto.recordId,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        createdByPersonId: ctx.personId as string,
      },
      include: {
        createdBy: {
          select: { id: true, fullName: true, primaryEmail: true }
        }
      }
    });
  }

  /**
   * List comments for a specific record.
   */
  async findAll(moduleCode: SourceModule, recordId: string, ctx: TenantContext) {
    return this.prisma.comment.findMany({
      where: {
        tenantId: ctx.tenantId,
        moduleCode,
        recordId,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, fullName: true, primaryEmail: true }
        }
      }
    });
  }
}
