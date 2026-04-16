import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateTrainingProgramDto } from './dto/create-training-program.dto';
import { UpdateTrainingProgramDto } from './dto/update-training-program.dto';
import { CreateTrainingEnrollmentDto } from './dto/create-training-enrollment.dto';
import { UpdateTrainingEnrollmentDto } from './dto/update-training-enrollment.dto';
import { TrainingProgramQueryDto } from './dto/training-program-query.dto';
import type { TenantContext } from '../../common/decorators/tenant-context.decorator';
import { Prisma, CompletionStatus } from '@prisma/client';

@Injectable()
export class TrainingService {
  constructor(private readonly prisma: PrismaService) {}

  async createProgram(dto: CreateTrainingProgramDto, ctx: TenantContext) {
    const existing = await this.prisma.trainingProgram.findFirst({
      where: { tenantId: ctx.tenantId, companyId: ctx.companyId, code: dto.code }
    });
    if (existing) throw new BadRequestException('Training Program code already exists in this company');

    return this.prisma.trainingProgram.create({
      data: {
        ...dto,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId
      }
    });
  }

  async findAllPrograms(query: TrainingProgramQueryDto, ctx: TenantContext) {
    const { search, category, deliveryMode, status, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.TrainingProgramWhereInput = {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      deletedAt: null
    };

    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (category) where.category = category;
    if (deliveryMode) where.deliveryMode = deliveryMode;
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      this.prisma.trainingProgram.findMany({
        where, skip, take: limit, orderBy: { code: 'asc' }
      }),
      this.prisma.trainingProgram.count({ where })
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
    };
  }

  async findOneProgram(id: string, ctx: TenantContext) {
    const item = await this.prisma.trainingProgram.findFirst({
      where: { id, tenantId: ctx.tenantId, deletedAt: null }
    });
    if (!item) throw new NotFoundException('Training program not found');
    return item;
  }

  async updateProgram(id: string, dto: UpdateTrainingProgramDto, ctx: TenantContext) {
    await this.findOneProgram(id, ctx);
    return this.prisma.trainingProgram.update({
      where: { id },
      data: dto
    });
  }

  async createEnrollment(dto: CreateTrainingEnrollmentDto, ctx: TenantContext) {
    // TODO: Trigger Event/Notification for assigned training
    return this.prisma.trainingEnrollment.create({
      data: {
        ...dto,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId
      }
    });
  }

  async updateEnrollment(id: string, dto: UpdateTrainingEnrollmentDto, ctx: TenantContext) {
    const enrollment = await this.prisma.trainingEnrollment.findFirst({
      where: { id, tenantId: ctx.tenantId }
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    const updated = await this.prisma.trainingEnrollment.update({
      where: { id },
      data: dto
    });

    if (enrollment.completionStatus !== CompletionStatus.COMPLETED && updated.completionStatus === CompletionStatus.COMPLETED) {
      // TODO: Gamification Hook
      // await this.gamificationEngineService.processEvent(
      //   GameEventType.TRAINING_COMPLETED,
      //   'TRAINING',
      //   enrollment.personId,
      //   enrollment.trainingProgramId,
      //   `Completed training program`,
      //   ctx
      // );
      // TODO: Trigger Notification hook (Training completion finalized, certificate available)
    }

    return updated;
  }

  async getPersonEnrollments(personId: string, ctx: TenantContext) {
    return this.prisma.trainingEnrollment.findMany({
      where: {
        personId,
        tenantId: ctx.tenantId
      },
      include: {
        trainingProgram: true
      },
      orderBy: { enrollmentDate: 'desc' }
    });
  }

  async getExpiringCertificates(daysWindow: number, ctx: TenantContext) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + daysWindow);

    return this.prisma.trainingEnrollment.findMany({
      where: {
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        completionStatus: CompletionStatus.COMPLETED,
        certificateExpiryDate: {
          not: null,
          lte: cutoffDate
        }
      },
      include: {
        trainingProgram: true,
        person: {
          select: { id: true, firstName: true, lastName: true, primaryEmail: true }
        }
      },
      orderBy: { certificateExpiryDate: 'asc' }
    });
  }
}
