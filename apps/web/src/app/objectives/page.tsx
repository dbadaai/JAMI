import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DataTableCard from '@/components/dashboard/DataTableCard';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import ProgressBar from '@/components/shared/ProgressBar';
import EmptyState from '@/components/shared/EmptyState';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';
import DeleteButton from '@/components/shared/DeleteButton';
import { PencilSquareIcon, FlagIcon } from '@heroicons/react/24/outline';
import ExportButton from '@/components/shared/ExportButton';

export default async function ObjectivesListPage(props: { searchParams: Promise<{ [key: string]: string | undefined }> }) {
  const searchParams = await props.searchParams;
  let objectivesData = { items: [], meta: { total: 0 } };
  
  const apiParams: any = { limit: 50 };
  if (searchParams.status) apiParams.status = searchParams.status;
  if (searchParams.type) apiParams.objectiveType = searchParams.type;
  
  try {
    objectivesData = await jamiFetch<any>('objectives', { params: apiParams, next: { revalidate: 0 } });
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Strategic Objectives" 
        description="Define, monitor, and execute your organization's mission-critical goals."
      >
        <div className="flex gap-3">
            <ExportButton data={objectivesData.items} filename="objectives_export" />
            <Link href="/objectives/new" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 transition-all flex items-center">
                New Objective
            </Link>
        </div>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/objectives" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm">All Goals</Link>
        <Link href="/objectives?status=OPEN" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-indigo-600">Active</Link>
        <Link href="/objectives?type=STRATEGIC" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-amber-600">Strategic</Link>
      </div>

      {objectivesData.items.length === 0 ? (
          <EmptyState 
            title="No Objectives Defined" 
            description="Your strategy map is empty. Define your first objective to start tracking organizational progress."
            icon={FlagIcon}
            actionLabel="Create First Objective"
            actionHref="/objectives/new"
          />
      ) : (
          <DataTableCard 
            title={`Active Objectives (${objectivesData.meta.total})`}
            data={objectivesData.items}
            columns={[
              { header: 'ID', accessor: (row: any) => <Link href={`/objectives/${row.id}`} className="text-indigo-600 font-mono text-[10px] hover:underline">{row.id.substring(0, 8)}</Link> },
              { header: 'Title', accessor: (row: any) => <span className="font-bold text-slate-900">{row.title}</span> },
              { header: 'Level', accessor: (row: any) => <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{row.objectiveType} • {row.levelType}</span> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
              { header: 'Progress', accessor: (row: any) => <ProgressBar progress={row.progressPercent} className="w-24" /> },
              { header: 'Priority', accessor: (row: any) => <PriorityBadge priority={row.priority} /> },
              { 
                header: '', 
                accessor: (row: any) => (
                    <div className="flex justify-end gap-1">
                        <Link href={`/objectives/${row.id}`} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit/View">
                            <PencilSquareIcon className="h-4 w-4" />
                        </Link>
                        <DeleteButton endpoint={`objectives/${row.id}`} confirmMessage={`Are you sure you want to delete objective: ${row.title}?`} />
                    </div>
                )
              },
            ]}
          />
      )}
    </div>
  );
}

