import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import RiskHeatmapGrid from '@/components/risks/RiskHeatmapGrid';
import { jamiFetch } from '@/lib/api';
import Link from 'next/link';

export default async function RiskHeatmapPage({ searchParams }: { searchParams: any }) {
  let matrix: any[] = [];
  
  const scoreType = searchParams.scoreType || 'inherent';

  try {
    matrix = await jamiFetch<any[]>('risks/heatmap', { params: searchParams });
  } catch (err) {
    console.error('Failed to load heatmap:', err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 text-gray-900">
      <PageHeader 
        title="Enterprise Risk Heatmap" 
        description="Visual distribution of identified risks across the 5x5 Likelihood and Impact matrix."
      >
        <Link 
          href="/risks" 
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-500"
        >
          ← Back to Risk List
        </Link>
      </PageHeader>

      <div className="flex flex-wrap gap-4 mb-8 bg-white p-4 shadow ring-1 ring-black/5 rounded-lg items-center">
         <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mr-2">Visualization Mode:</span>
         <div className="flex rounded-md shadow-sm">
            <Link 
              href="/risks/heatmap?scoreType=inherent"
              className={`px-4 py-2 text-xs font-semibold rounded-l-md border ${scoreType === 'inherent' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              Inherent Risk (Gross)
            </Link>
            <Link 
              href="/risks/heatmap?scoreType=residual"
              className={`px-4 py-2 text-xs font-semibold rounded-r-md border ${scoreType === 'residual' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              Residual Risk (Net)
            </Link>
         </div>
         <p className="ml-auto text-[10px] text-gray-400 italic">
            Showing {scoreType} scoring data across all companies and sites.
         </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-start">
         <div>
            <RiskHeatmapGrid matrix={matrix} />
         </div>

         <div className="space-y-6">
            <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-lg ring-1 ring-white/10">
               <h3 className="text-lg font-bold mb-2">Strategic Insight</h3>
               <p className="text-sm text-indigo-100 opacity-90 leading-relaxed">
                  Risks in the top-right quadrant (Critical Zone) require immediate attention and mandatory mitigation tasks. 
                  Low-scoring risks in the bottom-left should be monitored for movement during periodic reviews.
               </p>
               <div className="mt-4 flex gap-4">
                  <div className="flex flex-col">
                     <span className="text-2xl font-black">
                        {matrix.reduce((acc, curr) => acc + (curr.likelihoodScore * curr.impactScore >= 17 ? curr.riskCount : 0), 0)}
                     </span>
                     <span className="text-[10px] uppercase font-bold text-indigo-300">Critical Risks</span>
                  </div>
                  <div className="flex flex-col border-l border-indigo-700 pl-4">
                     <span className="text-2xl font-black">
                        {matrix.reduce((acc, curr) => acc + (curr.likelihoodScore * curr.impactScore >= 10 && curr.likelihoodScore * curr.impactScore < 17 ? curr.riskCount : 0), 0)}
                     </span>
                     <span className="text-[10px] uppercase font-bold text-indigo-300">High Risks</span>
                  </div>
               </div>
            </div>

            <div className="bg-white p-6 shadow ring-1 ring-black/5 rounded-xl">
               <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-widest">Heatmap Analysis</h3>
               <div className="space-y-4 text-xs text-gray-500 leading-normal">
                  <p>
                    <strong>Likelihood:</strong> Probability or frequency of the risk event occurring (1 = Rare, 5 = Almost Certain).
                  </p>
                  <p>
                    <strong>Impact:</strong> Magnitude of consequence should the risk materialize (1 = Insignificant, 5 = Catastrophic).
                  </p>
                  <p>
                    Clicking a populated cell in the grid above (WIP) will filter the dashboard to focus exclusively on that severity profile.
                  </p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
