import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DataTableCard from '@/components/dashboard/DataTableCard';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import EmptyState from '@/components/shared/EmptyState';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';
import DeleteButton from '@/components/shared/DeleteButton';
import { PencilSquareIcon, ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/outline';
import ExportButton from '@/components/shared/ExportButton';

export default async function FeedbackListPage({ searchParams }: { searchParams: { [key: string]: string | undefined } }) {
  let feedbackData = { items: [], meta: { total: 0 } };
  
  const apiParams: any = { limit: 50 };
  if (searchParams.status) apiParams.reviewStatus = searchParams.status;
  if (searchParams.severity) apiParams.severity = searchParams.severity;
  if (searchParams.type) apiParams.feedbackType = searchParams.type;
  
  try {
    feedbackData = await jamiFetch<any>('feedback', { params: apiParams, next: { revalidate: 0 } });
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Feedback & Inbox" 
        description="Monitor system improvements, organization-wide observations, and submissions."
      >
        <div className="flex gap-3">
            <ExportButton data={feedbackData.items} filename="feedback_export" />
            <Link href="/feedback/new" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 transition-all flex items-center">
                Submit Feedback
            </Link>
        </div>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/feedback" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm">All Feedback</Link>
        <Link href="/feedback?status=PENDING_REVIEW" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white hover:bg-slate-50 transition-all shadow-sm text-indigo-600">Pending Review</Link>
        <Link href="/feedback?severity=CRITICAL" className="text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg px-3 py-1.5 bg-white flex items-center gap-1.5 hover:bg-rose-50 transition-all shadow-sm text-rose-600">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span> Critical
        </Link>
      </div>

      {feedbackData.items.length === 0 ? (
          <EmptyState 
            title="No Feedback Found" 
            description="Your inbox is clear. New observations and complaints from employees will appear here."
            icon={ChatBubbleBottomCenterTextIcon}
            actionLabel="Submit First Entry"
            actionHref="/feedback/new"
          />
      ) : (
          <DataTableCard 
            title={`Recent Submissions (${feedbackData.meta.total})`}
            data={feedbackData.items}
            columns={[
              { header: 'ID', accessor: (row: any) => <Link href={`/feedback/${row.id}`} className="text-indigo-600 font-mono text-[10px] hover:underline">{row.id.substring(0, 8)}</Link> },
              { header: 'Title', accessor: (row: any) => <span className="font-bold text-slate-900">{row.title}</span> },
              { header: 'Type', accessor: (row: any) => <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{row.feedbackType}</span> },
              { header: 'Severity', accessor: (row: any) => <PriorityBadge priority={row.severity} /> },
              { header: 'Sentiment', accessor: (row: any) => <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-600">{row.sentiment || 'NEUTRAL'}</span> },
              { header: 'Status', accessor: (row: any) => <StatusBadge status={row.reviewStatus} /> },
              { header: 'Submitted', accessor: (row: any) => <span className="text-xs text-slate-500">{new Date(row.createdAt).toLocaleDateString()}</span> },
              { 
                header: '', 
                accessor: (row: any) => (
                    <div className="flex justify-end gap-1">
                        <Link href={`/feedback/${row.id}`} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit/View">
                            <PencilSquareIcon className="h-4 w-4" />
                        </Link>
                        <DeleteButton endpoint={`feedback/${row.id}`} confirmMessage={`Are you sure you want to delete feedback: ${row.title}?`} />
                    </div>
                )
              },
            ]}
          />
      )}
    </div>
  );
}

