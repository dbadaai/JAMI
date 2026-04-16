import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DataTableCard from '@/components/dashboard/DataTableCard';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';
import DeleteButton from '@/components/shared/DeleteButton';
import { PencilSquareIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import ExportButton from '@/components/shared/ExportButton';

export default async function KpisListPage(props: { searchParams: Promise<{ [key: string]: string | undefined }> }) {
  const searchParams = await props.searchParams;
  let kpisData = { items: [], meta: { total: 0 } };
  
  const apiParams: any = { limit: 50 };
  if (searchParams.status) apiParams.status = searchParams.status;
  if (searchParams.freq) apiParams.reportingFrequency = searchParams.freq;
  
  try {
    kpisData = await jamiFetch<any>('kpis', { params: apiParams, next: { revalidate: 0 } });
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Metrics & Performance" 
        description="Monitor key performance indicators, thresholds, and organizational health."
      >
        <div className="flex gap-3">
            <ExportButton data={kpisData.items} filename="kpis_export" />
            <Link href="/kpis/new" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 transition-all flex items-center">
                New KPI Def
            </Link>
        </div>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/kpis" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm">All Metrics</Link>
        <Link href="/kpis?status=ACTIVE" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-emerald-600">Active Only</Link>
        <Link href="/kpis?freq=MONTHLY" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-indigo-600">Monthly</Link>
      </div>

      {kpisData.items.length === 0 ? (
          <EmptyState 
            title="No Metrics Defined" 
            description="Your performance dashboard is silent. Define your first KPI to start measuring organizational success."
            icon={ChartBarIcon}
            actionLabel="Define First KPI"
            actionHref="/kpis/new"
          />
      ) : (
          <DataTableCard 
            title={`Performance Indicators (${kpisData.meta.total})`}
            data={kpisData.items}
            columns={[
              { header: 'ID', accessor: (row: any) => <Link href={`/kpis/${row.id}`} className="text-indigo-600 font-mono text-[10px] hover:underline">{row.id.substring(0, 8)}</Link> },
              { header: 'Metric Name', accessor: (row: any) => <span className="font-bold text-slate-900">{row.name}</span> },
              { header: 'Frequency', accessor: (row: any) => <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{row.reportingFrequency}</span> },
              { header: 'Target', accessor: (row: any) => <span className="text-xs font-bold text-slate-700">{row.targetValue}</span> },
              { header: 'Current', accessor: (row: any) => <span className="text-xs font-bold text-indigo-600">{row.currentValue ?? '-'}</span> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.status} /> },
              { 
                header: '', 
                accessor: (row: any) => (
                    <div className="flex justify-end gap-1">
                        <Link href={`/kpis/${row.id}`} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit/View">
                            <PencilSquareIcon className="h-4 w-4" />
                        </Link>
                        <DeleteButton endpoint={`kpis/${row.id}`} confirmMessage={`Are you sure you want to delete KPI: ${row.name}?`} />
                    </div>
                )
              },
            ]}
          />
      )}
    </div>
  );
}
