import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health/health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { CommentsModule } from './modules/comments/comments.module';
import { AttachmentsModule } from './modules/attachments/attachments.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditModule } from './modules/audit/audit.module';
import { CommonModule } from './modules/common/common.module';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { ObjectivesModule } from './modules/objectives/objectives.module';
import { KpisModule } from './modules/kpis/kpis.module';
import { AiModule } from './modules/ai/ai.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { CompetencyModule } from './modules/competency/competency.module';
import { TrainingModule } from './modules/training/training.module';
import { RisksModule } from './modules/risks/risks.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { SystemModelsModule } from './modules/system-models/system-models.module';

@Module({
  imports: [
    PrismaModule,
    CommonModule, // For EventService support platform-wide
    AuthModule,
    UsersModule,
    OrganizationModule,
    TasksModule,
    CommentsModule,
    AttachmentsModule,
    NotificationsModule,
    FeedbackModule,
    ObjectivesModule,
    KpisModule,
    CompetencyModule,
    TrainingModule,
    RisksModule,
    AuditModule,
    AiModule,
    GamificationModule,
    SystemModelsModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
