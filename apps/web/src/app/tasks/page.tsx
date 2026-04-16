import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DataTableCard from '@/components/dashboard/DataTableCard';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import EmptyState from '@/components/shared/EmptyState';
import { jamiFetch } from '@/lib/api';
import DeleteButton from '@/components/shared/DeleteButton';
import { PencilSquareIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
import ExportButton from '@/components/shared/ExportButton';
import Link from 'next/link';

export default async function TasksListPage(props: { searchParams: Promise<{ [key: string]: string | undefined }> }) {
  const searchParams = await props.searchParams;
  let tasksData = { items: [], meta: { total: 0 } };
  
  const apiParams: any = { limit: 50 };
  if (searchParams.status) apiParams.status = searchParams.status;
  if (searchParams.priority) apiParams.priority = searchParams.priority;
  if (searchParams.my === 'true') apiParams.myTasksOnly = true;
  
  try {
    tasksData = await jamiFetch<any>('tasks', { params: apiParams, next: { revalidate: 0 } });
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Tasks & Deliverables" 
        description="Track organization-wide work items, assignments, and execution status."
      >
        <div className="flex gap-3">
            <ExportButton data={tasksData.items} filename="tasks_export" />
            <Link href="/tasks/new" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 transition-all flex items-center">
                New Task
            </Link>
        </div>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/tasks" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm">All Items</Link>
        <Link href="/tasks?status=OPEN" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-indigo-600">Active</Link>
        <Link href="/tasks?my=true" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-emerald-600">Assigned To Me</Link>
      </div>

      {tasksData.items.length === 0 ? (
          <EmptyState 
            title="No Tasks Found" 
            description="Your task registry is empty. Create your first task to start tracking deliverables."
            icon={ClipboardDocumentCheckIcon}
            actionLabel="Create New Task"
            actionHref="/tasks/new"
          />
      ) : (
          <DataTableCard 
            title={`Active Deliverables (${tasksData.meta.total})`}
            data={tasksData.items}
            columns={[
              { header: 'ID', accessor: (row: any) => <Link href={`/tasks/${row.id}`} className="text-indigo-600 font-mono text-[10px] hover:underline">{row.id.substring(0, 8)}</Link> },
              { header: 'Title', accessor: (row: any) => <span className="font-bold text-slate-900">{row.title}</span> },
              { header: 'Type', accessor: (row: any) => <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{row.taskType}</span> },
              { header: 'Priority', accessor: (row: any) => <PriorityBadge priority={row.priority} /> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
              { header: 'Due Date', accessor: (row: any) => row.dueDate ? <span className="text-xs text-slate-500">{new Date(row.dueDate).toLocaleDateString()}</span> : '-' },
              { 
                header: '', 
                accessor: (row: any) => (
                    <div className="flex justify-end gap-1">
                        <Link href={`/tasks/${row.id}`} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit/View">
                            <PencilSquareIcon className="h-4 w-4" />
                        </Link>
                        <DeleteButton endpoint={`tasks/${row.id}`} confirmMessage={`Are you sure you want to delete task: ${row.title}?`} />
                    </div>
                )
              },
            ]}
          />
      )}
    </div>
  );
}
