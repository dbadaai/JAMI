import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { 
  RecordStatus, 
  PersonType, 
  ObjectiveType, 
  LevelType, 
  ObjectiveStatus, 
  ObjectiveReviewStatus,
  Priority,
  DirectionType,
  ReportingFrequency,
  DataSourceType,
  KpiStatus,
  PeriodType,
  StatusColor,
  FeedbackType,
  SourceChannel,
  SourceActorType,
  Severity,
  Sentiment,
  ReviewStatus,
  SourceModule,
  TaskType,
  TaskPriority,
  TaskStatus,
  RiskCategory,
  SourceType,
  RiskStatus,
  RiskReviewStatus,
  EscalationLevel,
  ControlEffectiveness,
  CompetencyType,
  DeliveryMode,
  TrainingStatus,
  AttendanceStatus,
  CompletionStatus,
  CompetencyStatus,
  CompetencyLevel,
  GapStatus,
  GameEventType,
  BadgeType,
  CriteriaType,
  RoleType,
  ScopeType
} from '@prisma/client';

@Injectable()
export class DemoUtilityService {
  private readonly logger = new Logger(DemoUtilityService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Scoped seed: Creates a sample organization structure within the active tenant.
   * Expanded to include Objectives, KPIs, Tasks, Feedback, Risks, and Gamification.
   */
  async seed(tenantId: string) {
    this.logger.log(`Seeding demo data for tenant: ${tenantId}`);

    // 0. Ensure the Tenant exists
    const tenant = await this.prisma.tenant.upsert({
      where: { code: tenantId },
      update: { status: RecordStatus.ACTIVE },
      create: {
        id: tenantId,
        code: tenantId,
        name: 'Root Demo Tenant',
      },
    });

    // 1. Create Company
    const company = await this.prisma.company.upsert({
      where: { code: `DEMO-WIDGET-${tenant.id}` },
      update: {},
      create: {
        id: `00000000-0000-0000-0000-0000000000c0`,
        tenantId,
        code: `DEMO-WIDGET-${tenantId}`,
        name: 'The Widget Group',
        industryType: 'Manufacturing',
        country: 'United Kingdom',
      },
    });

    // 2. Create Departments
    const deptCodes = ['HR', 'OPS', 'IT', 'SALES', 'RD'];
    const depts: any[] = [];
    for (const code of deptCodes) {
      const d = await this.prisma.department.upsert({
        where: { code: `${code}-${company.id}` },
        update: {},
        create: {
          tenantId,
          companyId: company.id,
          code: `${code}-${company.id}`,
          name: code === 'RD' ? 'Research & Development' : code,
        },
      });
      depts.push(d);
    }

    // 3. Create Site
    const site = await this.prisma.site.upsert({
      where: { code: `HQ-${company.id}` },
      update: {},
      create: {
        id: `00000000-0000-0000-0000-000000000517`,
        tenantId,
        companyId: company.id,
        code: `HQ-${company.id}`,
        name: 'Global Headquarters',
        city: 'London',
      },
    });

    // 3. Create Basic Roles
    const adminRole = await this.prisma.role.upsert({
        where: { id: `00000000-0000-0000-0000-000000000r01` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000000r01`,
            tenantId,
            name: 'Tenant Admin',
            roleType: RoleType.TENANT_ADMIN,
            description: 'Full access to tenant data and settings.',
        }
    });

    const managerRole = await this.prisma.role.upsert({
        where: { id: `00000000-0000-0000-0000-000000000r02` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000000r02`,
            tenantId,
            name: 'Manager',
            roleType: RoleType.USER,
            description: 'Can manage assigned teams and view reports.',
        }
    });

    // 4. Create People (CEO, Managers, Staff)
    const ceo = await this.prisma.person.upsert({
      where: { id: `00000000-0000-0000-0000-000000000ce0` },
      update: {},
      create: {
        id: `00000000-0000-0000-0000-000000000ce0`,
        tenantId,
        companyId: company.id,
        firstName: 'Sarah',
        lastName: 'Chief',
        fullName: 'Sarah Chief',
        primaryEmail: `ceo@widgetgroup-${tenantId}.com`,
        employeeCode: 'EMP001',
        status: RecordStatus.ACTIVE,
        personType: PersonType.EMPLOYEE,
      },
    });

    const ceoUser = await this.prisma.user.upsert({
        where: { personId: ceo.id },
        update: { isActive: true },
        create: {
            id: `00000000-0000-0000-0000-000000000u01`,
            tenantId,
            personId: ceo.id,
            email: ceo.primaryEmail!,
            username: 'sarah.chief',
            isActive: true,
        }
    });

    await this.prisma.userRole.upsert({
        where: { id: `00000000-0000-0000-0000-000000000ur1` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000000ur1`,
            tenantId,
            userId: ceoUser.id,
            roleId: adminRole.id,
            scopeType: ScopeType.TENANT,
            scopeId: tenantId,
        }
    });

    const managers: any[] = [];
    for (let i = 0; i < depts.length; i++) {
        const mgrId = `00000000-0000-0000-0000-00000000010${i}`;
        const m = await this.prisma.person.upsert({
            where: { id: mgrId },
            update: {},
            create: {
                id: mgrId,
                tenantId,
                companyId: company.id,
                departmentId: depts[i].id,
                siteId: site.id,
                managerPersonId: ceo.id,
                firstName: 'Manager',
                lastName: depts[i].name,
                fullName: `Manager ${depts[i].name}`,
                primaryEmail: `mgr.${depts[i].name.toLowerCase()}@widgetgroup-${tenantId}.com`,
                employeeCode: `EMP-MGR-${i}`,
            }
        });
        managers.push(m);

        const mUser = await this.prisma.user.upsert({
            where: { personId: m.id },
            update: { isActive: true },
            create: {
                id: `00000000-0000-0000-0000-000000000u1${i}`,
                tenantId,
                personId: m.id,
                email: m.primaryEmail!,
                username: `mgr.${depts[i].code.toLowerCase()}`,
                isActive: true,
            }
        });

        await this.prisma.userRole.upsert({
            where: { id: `00000000-0000-0000-0000-000000000ur1${i}` },
            update: {},
            create: {
                id: `00000000-0000-0000-0000-000000000ur1${i}`,
                tenantId,
                userId: mUser.id,
                roleId: managerRole.id,
                scopeType: ScopeType.DEPARTMENT,
                scopeId: depts[i].id,
            }
        });
    }

    const staff: any[] = [];
    for (let i = 0; i < 10; i++) {
        const mgr = managers[i % managers.length];
        const staffId = i < 10 ? `00000000-0000-0000-0000-00000000020${i}` : `00000000-0000-0000-0000-0000000002${i}`;
        const s = await this.prisma.person.upsert({
            where: { id: staffId },
            update: {},
            create: {
                id: staffId,
                tenantId,
                companyId: company.id,
                departmentId: mgr.departmentId,
                siteId: site.id,
                managerPersonId: mgr.id,
                firstName: 'Demo',
                lastName: `User ${i}`,
                fullName: `Demo User ${i}`,
                primaryEmail: `user.${i}@widgetgroup-${tenantId}.com`,
                employeeCode: `EMP-STF-${i}`,
            }
        });
        staff.push(s);
    }

    // 5. Create Objectives
    const obj1 = await this.prisma.objective.upsert({
        where: { id: `00000000-0000-0000-0000-000000000b11` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000000b11`,
            tenantId,
            companyId: company.id,
            title: 'Digital Transformation 2026',
            objectiveType: ObjectiveType.CORPORATE,
            levelType: LevelType.STRATEGIC,
            ownerPersonId: ceo.id,
            startDate: new Date('2026-01-01'),
            endDate: new Date('2026-12-31'),
            status: ObjectiveStatus.IN_PROGRESS,
            progressPercent: 35,
        }
    });

    // 6. Create KPIs
    const kpi1 = await this.prisma.kpi.upsert({
        where: { id: `00000000-0000-0000-0000-000000002100` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000002100`,
            tenantId,
            companyId: company.id,
            objectiveId: obj1.id,
            name: 'Platform Adoption Rate',
            code: 'KPI-ADOPT',
            unitOfMeasure: 'Percentage',
            directionType: DirectionType.HIGHER_IS_BETTER,
            targetValue: 85,
            warningThreshold: 70,
            criticalThreshold: 50,
            ownerPersonId: managers[2].id, // IT Manager
            reportingFrequency: ReportingFrequency.MONTHLY,
            status: KpiStatus.ACTIVE,
        }
    });

    // 7. Create KPI Readings (Green, Amber, Red variety)
    const months = ['Jan', 'Feb', 'Mar'];
    const values = [45, 65, 72];
    const colors = [StatusColor.RED, StatusColor.AMBER, StatusColor.GREEN];
    for (let i = 0; i < months.length; i++) {
        const readId = `00000000-0000-0000-0000-0000000021a${i}`;
        await this.prisma.kpiReading.upsert({
            where: { id: readId },
            update: {},
            create: {
                id: readId,
                tenantId,
                kpiId: kpi1.id,
                readingDate: new Date(2026, i, 28),
                periodType: PeriodType.MONTH,
                periodLabel: `2026-${months[i]}`,
                actualValue: values[i],
                targetValue: 85,
                varianceValue: values[i] - 85,
                variancePercent: ((values[i] - 85) / 85) * 100,
                statusColor: colors[i],
                enteredByPersonId: managers[2].id,
                commentary: `Monthly update for ${months[i]}`,
            }
        });
    }

    // 8. Create Feedback
    const feedback1 = await this.prisma.feedbackItem.upsert({
        where: { id: `00000000-0000-0000-0000-000000000f11` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000000f11`,
            tenantId,
            companyId: company.id,
            title: 'Mobile App Login Slowness',
            description: 'Users in remote sites report login taking > 10 seconds.',
            feedbackType: FeedbackType.COMPLAINT,
            sourceChannel: SourceChannel.MOBILE,
            sourceActorType: SourceActorType.CUSTOMER,
            severity: Severity.HIGH,
            sentiment: Sentiment.NEGATIVE,
            reviewStatus: ReviewStatus.UNDER_REVIEW,
        }
    });

    // 9. Create Risks (Linked to Feedback/Manual)
    const risk1 = await this.prisma.risk.upsert({
        where: { id: `00000000-0000-0000-0000-000000008151` },
        update: {},
        create: {
            id: `00000000-0000-0000-0000-000000008151`,
            tenantId,
            companyId: company.id,
            title: 'Major Data Center Outage',
            description: 'Dependency on single region provider creates single point of failure.',
            riskCategory: RiskCategory.TECHNOLOGY,
            sourceType: SourceType.MANUAL,
            ownerPersonId: managers[2].id,
            likelihoodScore: 2,
            impactScore: 5,
            inherentRiskScore: 10,
            status: RiskStatus.OPEN,
        }
    });

    const risk2 = await this.prisma.risk.upsert({
        where: { id: `risk-2-${tenantId}` },
        update: {},
        create: {
            id: `risk-2-${tenantId}`,
            tenantId,
            companyId: company.id,
            title: 'Unresolved Performance Issues (from Feedback)',
            description: 'Continuous slowness in mobile app may cause user churn.',
            riskCategory: RiskCategory.CUSTOMER,
            sourceType: SourceType.FEEDBACK,
            sourceRecordId: feedback1.id,
            ownerPersonId: managers[3].id, // Sales Manager
            likelihoodScore: 4,
            impactScore: 3,
            inherentRiskScore: 12,
            status: RiskStatus.UNDER_REVIEW,
        }
    });

    // 10. Create Tasks (Mixed statuses and connections)
    await this.prisma.task.upsert({
        where: { id: `task-1-${tenantId}` },
        update: {},
        create: {
            id: `task-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            title: 'Audit Login Performance Logs',
            description: 'Investigate the root cause of 10s delay.',
            taskType: TaskType.FEEDBACK,
            sourceModule: SourceModule.FEEDBACK,
            sourceRecordId: feedback1.id,
            assignedToPersonId: staff[0].id,
            assignedByPersonId: managers[2].id,
            status: TaskStatus.COMPLETED,
            completionPercent: 100,
            dueDate: new Date(),
        }
    });

    await this.prisma.task.upsert({
        where: { id: `task-2-${tenantId}` },
        update: {},
        create: {
            id: `task-2-${tenantId}`,
            tenantId,
            companyId: company.id,
            title: 'Implement Multi-Region Failover',
            description: 'Mitigation task for data center risk.',
            taskType: TaskType.RISK,
            sourceModule: SourceModule.RISK,
            sourceRecordId: risk1.id,
            assignedToPersonId: managers[2].id,
            status: TaskStatus.IN_PROGRESS,
            completionPercent: 20,
            dueDate: new Date('2026-06-01'),
            priority: TaskPriority.CRITICAL,
        }
    });

    // 11. Create Competencies
    const comp1 = await this.prisma.competency.upsert({
        where: { id: `comp-1-${tenantId}` },
        update: {},
        create: {
            id: `comp-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            code: 'CYBER-01',
            title: 'Cybersecurity Awareness',
            competencyType: CompetencyType.COMPLIANCE,
            status: CompetencyStatus.ACTIVE,
        }
    });

    // 12. Create Assessments
    await this.prisma.competencyAssessment.upsert({
        where: { id: `assess-1-${tenantId}` },
        update: {},
        create: {
            id: `assess-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            personId: staff[0].id,
            competencyId: comp1.id,
            assessmentDate: new Date(),
            assessedLevel: CompetencyLevel.KNOWLEDGE,
            requiredLevel: CompetencyLevel.SKILLED,
            gapStatus: GapStatus.MINOR_GAP,
            assessorPersonId: managers[0].id,
        }
    });

    // 13. Training Programs
    const train1 = await this.prisma.trainingProgram.upsert({
        where: { id: `train-1-${tenantId}` },
        update: {},
        create: {
            id: `train-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            code: 'T-NEST-01',
            title: 'Advanced NestJS Patterns',
            deliveryMode: DeliveryMode.ONLINE,
            status: TrainingStatus.ACTIVE,
            linkedCompetencyId: comp1.id,
        }
    });

    // 14. Training Enrollments
    await this.prisma.trainingEnrollment.upsert({
        where: { id: `enroll-1-${tenantId}` },
        update: {},
        create: {
            id: `enroll-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            trainingProgramId: train1.id,
            personId: staff[0].id,
            enrollmentDate: new Date(),
            attendanceStatus: AttendanceStatus.ATTENDED,
            completionStatus: CompletionStatus.IN_PROGRESS,
        }
    });

    // 15. Gamification Rules
    await this.prisma.gamePointRule.upsert({
        where: { id: `rule-1-${tenantId}` },
        update: {},
        create: {
            id: `rule-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            eventType: GameEventType.TASK_COMPLETED,
            moduleCode: 'TASK',
            points: 50,
        }
    });

    // 16. Score & Transactions
    await this.prisma.gameScore.upsert({
        where: { personId: staff[0].id },
        update: { totalPoints: 150, level: 2 },
        create: {
            tenantId,
            companyId: company.id,
            personId: staff[0].id,
            totalPoints: 150,
            level: 2,
        }
    });

    await this.prisma.gameTransaction.upsert({
        where: { id: `tx-1-${tenantId}` },
        update: {},
        create: {
            id: `tx-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            personId: staff[0].id,
            eventType: GameEventType.TASK_COMPLETED,
            moduleCode: 'TASK',
            points: 50,
            referenceNote: 'Initial Points Seeding',
        }
    });

    // 17. Badges
    const badge1 = await this.prisma.gameBadge.upsert({
        where: { code: `badge-starter-${tenantId}` },
        update: {},
        create: {
            tenantId,
            companyId: company.id,
            code: `badge-starter-${tenantId}`,
            title: 'Quick Starter',
            description: 'Completed your first task!',
            badgeType: BadgeType.ACHIEVEMENT,
            criteriaType: CriteriaType.COUNT,
            criteriaValue: '1',
        }
    });

    await this.prisma.gamePersonBadge.upsert({
        where: { id: `p-badge-1-${tenantId}` },
        update: {},
        create: {
            id: `p-badge-1-${tenantId}`,
            tenantId,
            companyId: company.id,
            personId: staff[0].id,
            badgeId: badge1.id,
        }
    });

    this.logger.log(`Seed completed for tenant: ${tenantId}`);
    return { success: true, message: 'Demo data seeded successfully with full scenario coverage.' };
  }

  /**
   * Scoped reset: Deletes business records for the tenant.
   * Preserves the Tenant record itself.
   */
  async reset(tenantId: string) {
    this.logger.warn(`Resetting demo data for tenant: ${tenantId}`);

    // Delete business records first (FK constraints)
    await this.prisma.gamePersonBadge.deleteMany({ where: { tenantId } });
    await this.prisma.gameBadge.deleteMany({ where: { tenantId } });
    await this.prisma.gameTransaction.deleteMany({ where: { tenantId } });
    await this.prisma.gameScore.deleteMany({ where: { tenantId } });
    await this.prisma.gamePointRule.deleteMany({ where: { tenantId } });
    
    await this.prisma.trainingEnrollment.deleteMany({ where: { tenantId } });
    await this.prisma.trainingProgram.deleteMany({ where: { tenantId } });
    await this.prisma.competencyAssessment.deleteMany({ where: { tenantId } });
    await this.prisma.personCompetency.deleteMany({ where: { tenantId } });
    await this.prisma.competency.deleteMany({ where: { tenantId } });
    
    await this.prisma.riskTask.deleteMany({ where: { tenantId } });
    await this.prisma.riskReview.deleteMany({ where: { tenantId } });
    await this.prisma.risk.deleteMany({ where: { tenantId } });
    
    await this.prisma.objectiveTask.deleteMany({ where: { tenantId } });
    await this.prisma.objectiveKpi.deleteMany({ where: { tenantId } });
    await this.prisma.objectiveReview.deleteMany({ where: { tenantId } });
    await this.prisma.kpiReading.deleteMany({ where: { tenantId } });
    await this.prisma.kpi.deleteMany({ where: { tenantId } });
    await this.prisma.objective.deleteMany({ where: { tenantId } });
    
    await this.prisma.task.deleteMany({ where: { tenantId } });
    await this.prisma.feedbackItem.deleteMany({ where: { tenantId } });
    
    // Delete organization structure
    await this.prisma.team.deleteMany({ where: { tenantId } });
    await this.prisma.site.deleteMany({ where: { tenantId } });
    await this.prisma.person.deleteMany({ where: { tenantId } });
    await this.prisma.department.deleteMany({ where: { tenantId } });
    await this.prisma.company.deleteMany({ where: { tenantId } });

    return { success: true, message: 'Tenant data reset successfully' };
  }
}
