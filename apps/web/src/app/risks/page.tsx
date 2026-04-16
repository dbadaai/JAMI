import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import RiskBandBadge from '@/components/risks/RiskBandBadge';
import EmptyState from '@/components/shared/EmptyState';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';
import DeleteButton from '@/components/shared/DeleteButton';
import { PencilSquareIcon, ShieldExclamationIcon } from '@heroicons/react/24/outline';
import ExportButton from '@/components/shared/ExportButton';

export default async function RiskListPage({ searchParams }: { searchParams: any }) {
  let risks: any[] = [];
  let total = 0;

  try {
    const res = await jamiFetch<any>('risks', { 
      params: { 
        ...searchParams,
        limit: 50 
      } 
    });
    risks = res.items || [];
    total = res.meta?.total || 0;
  } catch (err) {
    console.error('Failed to fetch risks:', err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 text-gray-900">
      <PageHeader 
        title="Risk Registry" 
        description="Monitor and mitigate strategic, operational, and financial threats across the organization."
      >
        <div className="flex gap-3">
            <ExportButton data={risks} filename="risks_export" />
            <Link 
            href="/risks/heatmap" 
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-600 shadow-sm ring-1 ring-inset ring-indigo-200 hover:bg-indigo-50 transition-all font-mono uppercase tracking-widest text-[10px]"
            >
            Heatmap
            </Link>
            <Link 
            href="/risks/new" 
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 transition-all flex items-center"
            >
            Identify New Risk
            </Link>
        </div>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
         <Link href="/risks" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm">All Risks</Link>
         <Link href="/risks?status=OPEN" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-indigo-600">Open Only</Link>
         <Link href="/risks?riskCategory=OPERATIONAL" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-amber-600">Operational</Link>
      </div>

      {risks.length === 0 ? (
        <EmptyState 
            title="No Risks Identified" 
            description="Your risk registry is clear. Identify potential threats to start building your mitigation strategy."
            icon={ShieldExclamationIcon}
            actionLabel="Identify First Risk"
            actionHref="/risks/new"
        />
      ) : (
        <div className="bg-white shadow-sm ring-1 ring-black/5 md:rounded-3xl overflow-hidden border border-slate-200">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-slate-50">
                <tr>
                <th className="py-4 pl-4 pr-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest sm:pl-6">Risk Title</th>
                <th className="px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Category</th>
                <th className="px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Score</th>
                <th className="px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Band</th>
                <th className="px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="relative py-4 pl-3 pr-4 sm:pr-6 whitespace-nowrap text-right">
                    <span className="sr-only">Actions</span>
                </th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
                {risks.map((risk) => (
                    <tr key={risk.id} className="hover:bg-slate-50 transition-colors">
                    <td className="whitespace-normal py-4 pl-4 pr-3 sm:pl-6">
                        <div className="flex flex-col">
                            <Link href={`/risks/${risk.id}`} className="font-bold text-slate-900 hover:text-indigo-600 transition-colors">
                            {risk.title}
                            </Link>
                            <span className="text-[10px] font-mono text-slate-400 mt-0.5">{risk.id.substring(0,8)}...</span>
                        </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{risk.riskCategory}</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-center">
                        <div className="flex flex-col items-center">
                            <span className="text-sm font-black text-slate-900">{risk.inherentRiskScore}</span>
                            <span className="text-[8px] text-slate-400 uppercase font-black font-mono tracking-tighter">Inherent</span>
                        </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4">
                        <RiskBandBadge band={risk.riskBand || 'LOW'} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 space-y-1">
                        <StatusBadge status={risk.status} />
                        <div className="block mt-1">
                        <StatusBadge status={risk.reviewStatus} />
                        </div>
                    </td>
                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right sm:pr-6">
                        <div className="flex justify-end gap-1">
                            <Link href={`/risks/${risk.id}`} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit/View">
                                <PencilSquareIcon className="h-4 w-4" />
                            </Link>
                            <DeleteButton endpoint={`risks/${risk.id}`} confirmMessage={`Are you sure you want to delete risk: ${risk.title}?`} />
                        </div>
                    </td>
                    </tr>
                ))}
            </tbody>
            </table>
        </div>
      )}
    </div>
  );
}
