import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DetailSection, { DetailItem, DetailItemFullWidth } from '@/components/shared/DetailSection';
import StatusBadge from '@/components/shared/StatusBadge';
import StatusColorBadge from '@/components/shared/StatusColorBadge';
import KpiReadingForm from '@/components/kpis/KpiReadingForm';
import KpiActionBar from '@/components/kpis/KpiActionBar';
import InsightCard from '@/components/shared/InsightCard';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';

export default async function KpiDetailPage({ params }: { params: { id: string } }) {
  let kpi: any = null;
  let readings: any[] = [];

  try {
    kpi = await jamiFetch<any>(`kpis/${params.id}`);
    
    // We expect the readings array optionally embedded, or we query it. 
    // The backend `GET /kpis/:id/readings` endpoint maps this cleanly.
    const resReadings = await jamiFetch<any>(`kpis/${params.id}/readings`, { params: { take: 10 }});
    readings = resReadings.items || [];
  } catch (err) {
    return <div className="p-10 text-red-500">Failed to load KPI.</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title={`${kpi.code}: ${kpi.name}`}
        description="Metric definitions, boundaries, and reading ingestion."
        backHref="/kpis"
        backLabel="Back to KPIs"
      >
        <StatusBadge status={kpi.status} />
      </PageHeader>

      <KpiActionBar kpiId={kpi.id} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core Detail Grid */}
        <div className="lg:col-span-2 space-y-8">
          {(kpi.aiInsightSummary || readings?.[0]?.aiInsight) && (
            <InsightCard 
              title="KPI Trend Analysis"
              insights={[
                ...(kpi.aiInsightSummary ? [{ label: 'Macro Label', value: <span className="font-semibold text-[11px] uppercase tracking-wider">{kpi.aiInsightSummary}</span> }] : []),
                ...(readings?.[0]?.aiInsight ? [{ label: 'Latest Check-in Insight', value: <span className="italic">{readings[0].aiInsight}</span> }] : [])
              ]} 
            />
          )}

           <DetailSection title="Metric Constraints">
            <DetailItemFullWidth label="Description" value={kpi.description || 'No description provided.'} />
            <DetailItem label="Unit Of Measure" value={kpi.unitOfMeasure} />
            <DetailItem label="Reporting Frequency" value={kpi.reportingFrequency} />
            <DetailItem label="Target Goal" value={<span className="font-bold text-lg text-indigo-700">{kpi.targetValue}</span>} />
            <DetailItem label="Baseline Value" value={kpi.baselineValue || 'None'} />
            <DetailItem label="Trend Direction" value={kpi.directionType} />
            <DetailItem label="Amber Threshold (Warn)" value={kpi.warningThreshold || 'Not Set'} />
            <DetailItem label="Red Threshold (Critical)" value={kpi.criticalThreshold || 'Not Set'} />
          </DetailSection>

          <DetailSection title="Data Source Integration">
            <DetailItem label="Data Origin" value={kpi.dataSourceType} />
            <DetailItem label="Owner/Steward Mapping" value={kpi.ownerPersonId} />
          </DetailSection>
        </div>

        {/* Readings and Links Column */}
        <div className="lg:col-span-1 space-y-8">
           
           {/* Link to Objective Parent */}
           <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6">
              <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Strategic Parent</h3>
              {kpi.objectiveId ? (
                 <Link href={`/objectives/${kpi.objectiveId}`} className="block text-sm border border-indigo-200 rounded p-3 bg-indigo-50 hover:bg-indigo-100 group">
                    <span className="font-medium text-indigo-800">Linked to Objective</span>
                    <span className="block mt-1 text-xs text-indigo-500 font-mono group-hover:underline">{kpi.objectiveId}</span>
                 </Link>
              ) : (
                <div className="text-sm text-gray-500 italic block border border-dashed border-gray-300 rounded p-3 text-center">
                  Orphaned KPI. Not tracked structurally to an objective.
                </div>
              )}
           </div>

           {/* Readings Array Output */}
           <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6">
              <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Most Recent Readings</h3>
              <div className="w-full overflow-x-auto mb-4">
                 <table className="min-w-full divide-y divide-gray-300">
                    <thead>
                      <tr>
                        <th scope="col" className="py-2 pl-4 pr-3 text-left text-xs font-medium text-gray-500 sm:pl-0">Period</th>
                        <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500">Actual</th>
                        <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500">Var %</th>
                        <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                       {readings.length === 0 ? (
                         <tr><td colSpan={4} className="py-4 text-center text-sm text-gray-500 italic">No datapoints ingested yet.</td></tr>
                       ) : (
                         readings.map((r: any) => (
                           <tr key={r.id}>
                             <td className="whitespace-nowrap py-2 pl-4 pr-3 text-xs text-gray-900 sm:pl-0">{r.periodLabel}</td>
                             <td className="whitespace-nowrap px-3 py-2 text-xs font-bold text-gray-900">{r.actualValue}</td>
                             <td className="whitespace-nowrap px-3 py-2 text-xs text-gray-500">{r.variancePercent}%</td>
                             <td className="whitespace-nowrap px-3 py-2 text-xs"><StatusColorBadge color={r.statusColor} /></td>
                           </tr>
                         ))
                       )}
                    </tbody>
                 </table>
              </div>
              
              {/* Manual Input Form Trigger Box */}
              <KpiReadingForm kpiId={kpi.id} />
           </div>

            {/* Per Approval context: Skip unsupported Comments and Attachments Panel for metrics cleanly. */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 text-center">
             <p className="text-xs text-gray-500 mb-1">Collaboration Features</p>
             <p className="text-xs text-gray-400 italic">Discussions on raw metrics are restricted. Add comments on corresponding tasks or objectives instead.</p>
          </div>

        </div>

      </div>
    </div>
  );
}
