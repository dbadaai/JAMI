import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DetailSection, { DetailItem, DetailItemFullWidth } from '@/components/shared/DetailSection';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import RiskBandBadge from '@/components/risks/RiskBandBadge';
import RiskScoreCard from '@/components/risks/RiskScoreCard';
import RiskScoringForm from '@/components/risks/RiskScoringForm';
import RiskReviewForm from '@/components/risks/RiskReviewForm';
import RiskTaskForm from '@/components/risks/RiskTaskForm';
import RiskActionBar from '@/components/risks/RiskActionBar';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';

export default async function RiskDetailPage({ params }: { params: { id: string } }) {
  let risk: any = null;

  try {
    risk = await jamiFetch<any>(`risks/${params.id}`);
  } catch (err) {
    return <div className="p-10 text-red-500">Failed to load risk detail. It may have been deleted.</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 text-gray-900">
      <PageHeader 
        title={risk.title}
        description={`Categorized as ${risk.riskCategory}. Track progress of mitigation and periodic assessments.`}
        backHref="/risks"
        backLabel="Back to Risk Register"
      >
        <div className="flex gap-x-3">
           <StatusBadge status={risk.status} />
           <StatusBadge status={risk.reviewStatus} />
        </div>
      </PageHeader>

      <RiskActionBar riskId={risk.id} currentStatus={risk.status} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Details & Scoring */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <RiskScoreCard 
                label="Inherent Assessment"
                likelihood={risk.likelihoodScore}
                impact={risk.impactScore}
                score={risk.inherentRiskScore}
                band={risk.riskBand}
             />
             <RiskScoreCard 
                label="Residual (Current) Assessment"
                likelihood={risk.residualLikelihoodScore || risk.likelihoodScore}
                impact={risk.residualImpactScore || risk.impactScore}
                score={risk.residualRiskScore}
                band={risk.residualRiskBand}
             />
          </div>

          <DetailSection title="Context & Narrative">
             <DetailItemFullWidth label="Description" value={risk.description} />
             <DetailItem label="Source Module" value={risk.sourceType} />
             <DetailItem label="Source Record ID" value={risk.sourceRecordId || 'Not Linked'} />
             <DetailItem label="Identified Date" value={risk.identifiedDate ? new Date(risk.identifiedDate).toLocaleDateString() : 'Unknown'} />
             <DetailItem label="Target Mitigation Date" value={risk.targetDate ? new Date(risk.targetDate).toLocaleDateString() : 'Not Set'} />
          </DetailSection>

          <DetailSection title="Controls & Treatment">
             <DetailItemFullWidth label="Existing Controls" value={risk.existingControls || 'None identified.'} />
             <DetailItemFullWidth label="Treatment Strategy" value={risk.treatmentPlan || 'No plan defined.'} />
             <DetailItem label="Control Effectiveness" value={risk.controlEffectiveness || 'Not Assessed'} />
             <DetailItem label="Escalation Level" value={risk.escalationLevel} />
          </DetailSection>

          {/* Review History */}
          <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 overflow-hidden">
             <div className="px-4 py-5 sm:px-6 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900">Risk Review Log</h3>
             </div>
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-300">
                   <thead>
                      <tr className="bg-gray-50 uppercase text-[10px] text-gray-500 tracking-wider">
                         <th className="py-2 px-6 text-left">Date</th>
                         <th className="px-3 py-2 text-left">Review Status</th>
                         <th className="px-3 py-2 text-left">Assessor</th>
                         <th className="px-3 py-2 text-left">Notes</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-200">
                      {risk.reviews?.length === 0 ? (
                        <tr><td colSpan={4} className="py-6 text-center text-xs text-gray-400 italic">No formal reviews logged yet.</td></tr>
                      ) : (
                        risk.reviews?.map((review: any) => (
                           <tr key={review.id} className="text-sm">
                              <td className="whitespace-nowrap py-3 px-6 text-gray-500">{new Date(review.reviewDate).toLocaleDateString()}</td>
                              <td className="whitespace-nowrap px-3 py-3"><StatusBadge status={review.reviewStatus} /></td>
                              <td className="whitespace-nowrap px-3 py-3 text-gray-400 font-mono text-[10px]">{review.reviewedByPersonId}</td>
                              <td className="px-3 py-3 text-gray-600 line-clamp-1">{review.reviewNote || '-'}</td>
                           </tr>
                        ))
                      )}
                   </tbody>
                </table>
             </div>
          </div>

           {/* Placeholder for Comments/Attachments as per decision #2 */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
             <span className="text-indigo-600 mb-2 block">
                <svg className="mx-auto h-8 w-8 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
             </span>
             <h4 className="text-sm font-semibold text-gray-600">Collaboration Restricted</h4>
             <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
                The Risk Module does not currently support threaded comments or file attachments natively. 
                Please document findings in the <strong>Risk Review Log</strong> or within linked <strong>Mitigation Tasks</strong>.
             </p>
          </div>

        </div>

        {/* Right Column: Actions & Tasks */}
        <div className="lg:col-span-1 space-y-8">
           
           <RiskScoringForm 
              riskId={risk.id}
              initialLikelihood={risk.likelihoodScore}
              initialImpact={risk.impactScore}
              initialResLikelihood={risk.residualLikelihoodScore}
              initialResImpact={risk.residualImpactScore}
              initialEffectiveness={risk.controlEffectiveness}
           />

           <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6">
              <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Mitigation Progress</h3>
              <div className="space-y-4 mb-6">
                 {risk.tasks?.length === 0 ? (
                    <div className="text-xs text-gray-400 italic text-center p-4 border border-dashed rounded">No mitigation tasks linked.</div>
                 ) : (
                    risk.tasks?.map((rt: any) => (
                       <Link key={rt.id} href={`/tasks/${rt.taskId}`} className="group block p-3 rounded border border-gray-100 hover:bg-indigo-50 transition-colors">
                          <div className="flex justify-between items-start">
                             <span className="text-xs font-medium text-gray-900 group-hover:text-indigo-700">{rt.task?.title}</span>
                             <StatusBadge status={rt.task?.status} />
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                             <span className="text-[10px] text-gray-400 font-mono italic">{rt.task?.id.substring(0,8)}</span>
                             <PriorityBadge priority={rt.task?.priority} />
                          </div>
                       </Link>
                    ))
                 )}
              </div>
              <RiskTaskForm riskId={risk.id} />
           </div>

           <RiskReviewForm riskId={risk.id} />

           <DetailSection title="Executive Stewardship">
              <DetailItem label="Owner" value={risk.ownerPersonId} />
              <DetailItem label="Sponsor" value={risk.sponsorPersonId || 'None'} />
              <DetailItem label="Identified By" value={risk.identifiedByPersonId || 'Unknown'} />
           </DetailSection>

        </div>

      </div>
    </div>
  );
}
