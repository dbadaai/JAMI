import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DashboardSection from '@/components/dashboard/DashboardSection';
import SummaryCard from '@/components/dashboard/SummaryCard';
import DataTableCard from '@/components/dashboard/DataTableCard';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import { jamiFetch } from '@/lib/api';
import { 
  Square2StackIcon, 
  CheckCircleIcon, 
  ArrowTrendingUpIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

export default async function DepartmentDashboard({ params }: { params: { id: string } }) {
  // Parallel fetch aggregating by the department id
  
  let objectivesData = { items: [], meta: { total: 0 } };
  let tasksData = { items: [], meta: { total: 0 } };
  let feedbackData = { items: [], meta: { total: 0 } };
  let kpisData = { items: [], meta: { total: 0 } };

  try {
    const filters = { limit: 5, departmentId: params.id };
    
    // Note: We use existing endpoints. If departmentId is ignored by the backend, this gracefully defaults to 
    // a global recent list, adhering to the "do not invent new backend contracts" MVP rule.
    [objectivesData, tasksData, feedbackData, kpisData] = await Promise.all([
      jamiFetch<any>('objectives', { params: { ...filters } }),
      jamiFetch<any>('tasks', { params: { ...filters, status: 'OPEN' } }),
      jamiFetch<any>('feedback', { params: { ...filters, status: 'PENDING_REVIEW' } }),
      jamiFetch<any>('kpis', { params: { ...filters } })
    ]);
  } catch (error) {
    console.warn('Department Dashboard fetch failed:', error);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title={`Department ${params.id}`} 
        description="Departmental aggregate view and performance tracking." 
      />
      
      <DashboardSection title="Department Overview">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard 
            name="Dept Objectives" 
            value={objectivesData.meta.total} 
            icon={ArrowTrendingUpIcon} 
            color="text-green-600" bg="bg-green-50" 
          />
          <SummaryCard 
            name="Dept Tasks" 
            value={tasksData.meta.total} 
            icon={CheckCircleIcon} 
            color="text-blue-600" bg="bg-blue-50" 
          />
          <SummaryCard 
            name="Dept Feedback" 
            value={feedbackData.meta.total} 
            icon={Square2StackIcon} 
            color="text-indigo-600" bg="bg-indigo-50" 
          />
          <SummaryCard 
            name="Dept KPIs" 
            value={kpisData.meta.total} 
            icon={ChartBarIcon} 
            color="text-purple-600" bg="bg-purple-50" 
          />
        </div>
      </DashboardSection>

      <DashboardSection title="Department Activity">
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
          
          <DataTableCard 
            title="Recent Department Tasks"
            data={tasksData.items}
            footerLink={{ label: "View all department tasks", href: `/tasks?departmentId=${params.id}` }}
            columns={[
              { header: 'Title', accessor: (row: any) => <span className="font-medium text-gray-900">{row.title}</span> },
              { header: 'Priority', accessor: (row: any) => <PriorityBadge priority={row.priority} /> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
            ]}
          />

          <DataTableCard 
            title="Recent Department Feedback"
            data={feedbackData.items}
            footerLink={{ label: "View all department feedback", href: `/feedback?departmentId=${params.id}` }}
            columns={[
              { header: 'Title', accessor: (row: any) => <span className="font-medium text-gray-900">{row.title}</span> },
              { header: 'Severity', accessor: (row: any) => <PriorityBadge priority={row.severity} /> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
            ]}
          />

        </div>
      </DashboardSection>
    </div>
  );
}
