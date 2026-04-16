import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { SourceModule } from '@prisma/client';

@Injectable()
export class AttachmentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Register a new attachment (metadata only).
   */
  async create(dto: CreateAttachmentDto, ctx: TenantContext) {
    // Mocked File URL logic (Implementation Placeholder)
    const fileUrl = dto.fileUrl || `https://storage.jami.com/${ctx.tenantId}/${dto.moduleCode}/${dto.recordId}/${Date.now()}_${dto.fileName}`;

    return this.prisma.attachment.create({
      data: {
        fileName: dto.fileName,
        fileType: dto.fileType,
        fileSize: dto.fileSize,
        fileUrl: fileUrl,
        moduleCode: dto.moduleCode,
        recordId: dto.recordId,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        uploadedByPersonId: ctx.personId as string,
      },
      include: {
        uploadedBy: {
          select: { id: true, fullName: true, primaryEmail: true }
        }
      }
    });
  }

  /**
   * List attachments for a specific record.
   */
  async findAll(moduleCode: SourceModule, recordId: string, ctx: TenantContext) {
    return this.prisma.attachment.findMany({
      where: {
        tenantId: ctx.tenantId,
        moduleCode,
        recordId,
      },
      orderBy: { uploadedAt: 'desc' },
      include: {
        uploadedBy: {
          select: { id: true, fullName: true, primaryEmail: true }
        }
      }
    });
  }
}
