import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DetailSection, { DetailItem, DetailItemFullWidth } from '@/components/shared/DetailSection';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import CommentsPanel from '@/components/shared/CommentsPanel';
import AttachmentsPanel from '@/components/shared/AttachmentsPanel';
import FeedbackActionBar from '@/components/feedback/FeedbackActionBar';
import InsightCard from '@/components/shared/InsightCard';
import { jamiFetch } from '@/lib/api';

export default async function FeedbackDetailPage({ params }: { params: { id: string } }) {
  let feedback: any = null;

  try {
    feedback = await jamiFetch<any>(`feedback/${params.id}`);
  } catch (err) {
    return <div className="p-10 text-red-500">Failed to load feedback. It may not exist.</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title={feedback.title}
        description="Review details, determine actions, and coordinate response."
        backHref="/feedback"
        backLabel="Back to Feedback Inbox"
      >
        <StatusBadge status={feedback.reviewStatus} />
        <span className="ml-2">
          <PriorityBadge priority={feedback.severity} />
        </span>
      </PageHeader>

      <FeedbackActionBar 
        feedbackId={feedback.id} 
        currentStatus={feedback.reviewStatus} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          
          {(feedback.aiSummary || feedback.aiCategory) && (
            <InsightCard 
              title="Intelligent Feedback Analysis"
              insights={[
                { label: 'Category Maps', value: <span className="font-mono text-xs bg-indigo-100 px-2 py-0.5 rounded">{feedback.aiCategory || 'Uncategorized'}</span> },
                { label: 'Sentiment', value: <span className="font-semibold text-[11px] uppercase tracking-wider">{feedback.sentiment || 'NEUTRAL'}</span> },
                { label: 'Synopsis', value: <span className="italic">{feedback.aiSummary}</span> }
              ]} 
            />
          )}

          <DetailSection title="Details & Submissions">
            <DetailItemFullWidth label="Description" value={feedback.description || 'No description provided.'} />
            <DetailItem label="Type" value={feedback.feedbackType} />
            <DetailItem label="Source Channel" value={feedback.sourceChannel} />
            <DetailItem label="Source Actor Type" value={feedback.sourceActorType} />
            <DetailItem label="Submitted By Person ID" value={feedback.submittedByPersonId || 'Anonymous/None'} />
            <DetailItem label="Submitted By Name" value={feedback.submittedByName || 'Anonymous'} />
            <DetailItem label="Customer/Supplier Reference" value={feedback.customerName || feedback.supplierName || 'None'} />
            
            {(feedback.resolutionType || feedback.resolvedAt) && (
              <DetailItem label="Resolution Type" value={<span className="font-semibold text-green-700">{feedback.resolutionType || 'RESOLVED'}</span>} />
            )}
          </DetailSection>



          <CommentsPanel moduleCode="FEEDBACK" recordId={feedback.id} />
        </div>

        <div className="lg:col-span-1 space-y-8">
          <DetailSection title="Audit Metadata">
            <DetailItem label="Sentiment Rating" value={feedback.sentiment || 'NEUTRAL'} />
            <DetailItem label="Created At" value={new Date(feedback.createdAt).toLocaleDateString()} />
            <DetailItem label="Duplicate Flag" value={feedback.duplicateFlag ? 'Yes' : 'No'} />
            <DetailItem label="Reviewer ID" value={feedback.reviewerPersonId || 'Unassigned'} />
          </DetailSection>

          <AttachmentsPanel moduleCode="FEEDBACK" recordId={feedback.id} />
        </div>
      </div>
    </div>
  );
}
