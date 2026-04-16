import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DashboardSection from '@/components/dashboard/DashboardSection';
import SummaryCard from '@/components/dashboard/SummaryCard';
import DataTableCard from '@/components/dashboard/DataTableCard';
import MetricDistributionCard from '@/components/dashboard/MetricDistributionCard';
import ExecutiveInsightPanel from '@/components/dashboard/ExecutiveInsightPanel';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import { jamiFetch } from '@/lib/api';
import { 
  Square2StackIcon, 
  CheckCircleIcon, 
  ArrowTrendingUpIcon,
  ChartBarIcon,
  FireIcon,
  AcademicCapIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';
import { GamificationSummaryWidget } from '@/components/gamification/GamificationSummaryWidget';

export default async function ExecutiveDashboard() {
  let objectivesData = { items: [], meta: { total: 0 } };
  let tasksData = { items: [], meta: { total: 0 } };
  let feedbackData = { items: [], meta: { total: 0 } };
  let kpisData = { items: [], meta: { total: 0 } };
  let competenciesData = { items: [], meta: { total: 0 } };
  let expiringData: any[] = [];
  let gamificationScore = { totalPoints: 0, level: 1 };
  let leaderboardData: any[] = [];

  try {
    // Increase limits temporarily to provide functional MVP aggregation across local arrays
    // A future backend /aggregate endpoint is heavily recommended for production.
    [objectivesData, tasksData, feedbackData, kpisData, competenciesData, expiringData, gamificationScore, leaderboardData] = await Promise.all([
      jamiFetch<any>('objectives', { params: { limit: 100 } }),
      jamiFetch<any>('tasks', { params: { limit: 100 } }),
      jamiFetch<any>('feedback', { params: { limit: 100 } }),
      jamiFetch<any>('kpis', { params: { limit: 100 } }),
      jamiFetch<any>('competencies', { params: { limit: 100 } }),
      jamiFetch<any[]>('training-enrollments/reports/expiring', { params: { days: 90 } }),
      jamiFetch<any>('gamification/score/me'),
      jamiFetch<any[]>('gamification/leaderboard'),
    ]);
  } catch (error) {
    console.warn('Dashboard fetch failed (API may be down or unreachable):', error);
  }

  // -------------------------------------------------------------
  // Temporary MVP Synthesizers (Derived from local memory limits)
  // -------------------------------------------------------------
  
  // KPI Distributions
  const kpiActive = kpisData.items.filter((k: any) => k.status === 'ACTIVE').length;
  const kpiDraft = kpisData.items.filter((k: any) => k.status === 'DRAFT').length;
  const kpiRetired = kpisData.items.filter((k: any) => k.status === 'RETIRED').length;

  // Objective Status
  const objOnTrack = objectivesData.items.filter((o: any) => o.status === 'ACTIVE').length; // Simplification mapping
  const objClosed = objectivesData.items.filter((o: any) => o.status === 'CLOSED').length;

  // Task Execution
  const taskOpen = tasksData.items.filter((t: any) => t.status === 'OPEN').length;
  const taskInProgress = tasksData.items.filter((t: any) => t.status === 'IN_PROGRESS').length;
  const taskDone = tasksData.items.filter((t: any) => t.status === 'COMPLETED').length;

  // Feedback Tracking
  const fbPending = feedbackData.items.filter((f: any) => f.reviewStatus === 'PENDING_REVIEW').length;
  const fbAction = feedbackData.items.filter((f: any) => f.reviewStatus === 'ACTION_REQUIRED').length;
  const fbResolved = feedbackData.items.filter((f: any) => f.reviewStatus === 'RESOLVED').length;

  // Synthesize Narrative
  const openActionTickets = taskOpen + taskInProgress;
  const pendingFB = fbPending + fbAction;
  const totalExpiring = expiringData.length;

  const narrativeText = [
    `The platform is actively mapping ${kpisData.meta.total || 0} KPIs to ${objectivesData.meta.total || 0} Strategic Objectives across the enterprise context.`,
    `Operational execution load sits at ${openActionTickets} open tasks, with an active feedback loop requiring ${pendingFB} direct actions or reviews.`,
    `Capability modeling covers ${competenciesData.meta.total || 0} core definitions. Compliance auditing detects ${totalExpiring} certifications expiring within the next 90-day execution window.`
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Executive Dashboard" 
        description="Dynamic organizational synthesis and ecosystem aggregation." 
      />

      {/* AI Synthetic Narrative */}
      <ExecutiveInsightPanel insights={narrativeText} />
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 items-start">
        <div className="lg:col-span-3">
          <DashboardSection title="Ecosystem Overview">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
          <SummaryCard name="Objectives" value={objectivesData.meta.total} icon={ArrowTrendingUpIcon} color="text-green-600" bg="bg-green-50" />
          <SummaryCard name="KPIs" value={kpisData.meta.total} icon={ChartBarIcon} color="text-purple-600" bg="bg-purple-50" />
          <SummaryCard name="Tasks" value={tasksData.meta.total} icon={CheckCircleIcon} color="text-blue-600" bg="bg-blue-50" />
          <SummaryCard name="Feedback" value={feedbackData.meta.total} icon={Square2StackIcon} color="text-indigo-600" bg="bg-indigo-50" />
          <SummaryCard name="Competencies" value={competenciesData.meta.total} icon={FireIcon} color="text-orange-600" bg="bg-orange-50" />
          <SummaryCard name="Expiring (90d)" value={totalExpiring} icon={AcademicCapIcon} color="text-red-600" bg="bg-red-50" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           <MetricDistributionCard 
             title="KPI Status" 
             totalValue={kpisData.meta.total}
             metrics={[
               { label: 'Active', count: kpiActive, colorClass: 'text-green-600', bgClass: 'bg-green-500' },
               { label: 'Draft', count: kpiDraft, colorClass: 'text-gray-600', bgClass: 'bg-gray-400' },
               { label: 'Retired', count: kpiRetired, colorClass: 'text-red-600', bgClass: 'bg-red-500' },
             ]} 
           />
           <MetricDistributionCard 
             title="Task Execution" 
             totalValue={tasksData.meta.total}
             metrics={[
               { label: 'Open', count: taskOpen, colorClass: 'text-gray-600', bgClass: 'bg-gray-400' },
               { label: 'In Progress', count: taskInProgress, colorClass: 'text-blue-600', bgClass: 'bg-blue-500' },
               { label: 'Completed', count: taskDone, colorClass: 'text-green-600', bgClass: 'bg-green-500' },
             ]} 
           />
           <MetricDistributionCard 
             title="Feedback Diagnostics" 
             totalValue={feedbackData.meta.total}
             metrics={[
               { label: 'Pending', count: fbPending, colorClass: 'text-yellow-600', bgClass: 'bg-yellow-500' },
               { label: 'Action Required', count: fbAction, colorClass: 'text-red-600', bgClass: 'bg-red-500' },
               { label: 'Resolved/Closed', count: fbResolved, colorClass: 'text-emerald-600', bgClass: 'bg-emerald-500' },
             ]} 
           />
           <MetricDistributionCard 
             title="Objectives Health" 
             totalValue={objectivesData.meta.total}
             metrics={[
               { label: 'Active', count: objOnTrack, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-500' },
               { label: 'Closed', count: objClosed, colorClass: 'text-gray-600', bgClass: 'bg-gray-400' }
             ]} 
           />
        </div>
      </DashboardSection>
        </div>
        <div className="lg:col-span-1 pt-12">
          <GamificationSummaryWidget 
            score={gamificationScore} 
            rank={leaderboardData.find((l: any) => l.points === gamificationScore.totalPoints)?.rank} 
          />
      </div>
    </div>

      <DashboardSection title="Recent Activity">
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
          
          <DataTableCard 
            title="Latest Open Tasks"
            data={tasksData.items.slice(0, 5)}
            footerLink={{ label: "View all tasks", href: "/tasks" }}
            columns={[
              { header: 'Title', accessor: (row: any) => <span className="font-medium text-gray-900">{row.title}</span> },
              { header: 'Priority', accessor: (row: any) => <PriorityBadge priority={row.priority} /> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
            ]}
          />

          <DataTableCard 
            title="Recent Feedback Items"
            data={feedbackData.items.slice(0, 5)}
            footerLink={{ label: "View all feedback", href: "/feedback" }}
            columns={[
              { header: 'Title', accessor: (row: any) => <span className="font-medium text-gray-900">{row.title}</span> },
              { header: 'Type', accessor: (row: any) => row.feedbackType },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
            ]}
          />

        </div>
      </DashboardSection>
    </div>
  );
}
