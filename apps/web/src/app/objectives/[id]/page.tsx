import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DetailSection, { DetailItem, DetailItemFullWidth } from '@/components/shared/DetailSection';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import ProgressBar from '@/components/shared/ProgressBar';
import ObjectiveProgressForm from '@/components/objectives/ObjectiveProgressForm';
import LinkKpiForm from '@/components/objectives/LinkKpiForm';
import { jamiFetch } from '@/lib/api';

export default async function ObjectiveDetailPage({ params }: { params: { id: string } }) {
  let objective: any = null;

  try {
    objective = await jamiFetch<any>(`objectives/${params.id}`);
  } catch (err) {
    return <div className="p-10 text-red-500">Failed to load objective.</div>;
  }

  // Safely extract linked array info ensuring default empty arrays
  const childObjectives = objective.childObjectives || [];
  const linkedKpis = objective.objectiveKpis?.map((k: any) => k.kpi) || [];
  const linkedTasks = objective.objectiveTasks?.map((t: any) => t.task) || [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title={`${objective.title}`}
        description={`Strategic tracking - ${objective.objectiveType} | ${objective.levelType}`}
        backHref="/objectives"
        backLabel="Back to Objectives"
      >
        <StatusBadge status={objective.status} />
        <span className="ml-2">
          <PriorityBadge priority={objective.priority} />
        </span>
      </PageHeader>

      <ObjectiveProgressForm 
        objectiveId={objective.id} 
        currentProgress={objective.progressPercent}
        currentReviewStatus={objective.reviewStatus}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <DetailSection title="Objective Framework">
            <DetailItemFullWidth label="Description" value={objective.description || 'No description provided.'} />
            <DetailItemFullWidth label="Success Criteria" value={objective.successCriteria || 'Not defined.'} />
            
            <div className="sm:col-span-2 mt-4 pt-4 border-t border-gray-100">
               <label className="text-sm font-medium text-gray-500 block mb-2">Overall Progress Alignment</label>
               <ProgressBar progress={objective.progressPercent} className="w-full max-w-md h-4" colorClass={objective.progressPercent >= 100 ? 'bg-green-600' : 'bg-indigo-600'} />
            </div>
          </DetailSection>

          {objective.aiSummary && (
             <div className="rounded-md bg-blue-50 p-4 ring-1 ring-blue-200">
             <div className="flex">
               <div className="ml-3 flex-1 md:flex md:justify-between">
                 <p className="text-sm text-blue-700">
                    <strong>AI Progress Summary: </strong>
                    <span className="block mt-2 italic">"{objective.aiSummary}"</span>
                 </p>
               </div>
             </div>
           </div>
          )}

          <DetailSection title={`Linked Tracking KPIs (${linkedKpis.length})`}>
             <DetailItemFullWidth label="" value={
               <div className="w-full max-h-64 overflow-y-auto">
                 {linkedKpis.length === 0 ? <p className="text-sm text-gray-500 italic">No KPIs linked.</p> : (
                    <ul className="divide-y divide-gray-100 border border-gray-200 rounded-md">
                      {linkedKpis.map((kpi: any) => (
                        <li key={kpi.id} className="p-3 flex justify-between items-center text-sm">
                           <div>
                             <a href={`/kpis/${kpi.id}`} className="font-semibold text-indigo-600 hover:underline">{kpi.name}</a>
                             <span className="ml-2 text-gray-500 text-xs">({kpi.code})</span>
                           </div>
                           <StatusBadge status={kpi.status} />
                        </li>
                      ))}
                    </ul>
                 )}
                 <LinkKpiForm objectiveId={objective.id} />
               </div>
             } />
          </DetailSection>

        </div>

        <div className="lg:col-span-1 space-y-8">
          <DetailSection title="Performance Parameters">
            <DetailItem label="Status Tracking" value={<StatusBadge status={objective.reviewStatus} />} />
            <DetailItem label="Start Date" value={new Date(objective.startDate).toLocaleDateString()} />
            <DetailItem label="End Date" value={new Date(objective.endDate).toLocaleDateString()} />
            <DetailItem label="Owner ID" value={objective.ownerPersonId} />
            <DetailItem label="Priority" value={<PriorityBadge priority={objective.priority} />} />
            <DetailItem label="Weight / Significance" value={objective.weight ? `${objective.weight}` : 'N/A'} />
          </DetailSection>

           {/* Per Approval context: Skip unsupported Comments and Attachments Panel natively mapped here to avoid cross-module pollution unless backend is entirely ready. A placeholder helps guide the intent */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 text-center">
             <p className="text-xs text-gray-500 mb-1">Collaboration Features</p>
             <p className="text-xs text-gray-400 italic">Comments and Attachments module code extensions for objectives are planned for a subsequent update.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
