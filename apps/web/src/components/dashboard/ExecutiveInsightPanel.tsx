import React from 'react';
import { PresentationChartLineIcon } from '@heroicons/react/24/outline';

interface ExecutiveInsightPanelProps {
  insights: string[];
}

export default function ExecutiveInsightPanel({ insights }: ExecutiveInsightPanelProps) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-gray-900 to-indigo-900 rounded-lg shadow-lg overflow-hidden mb-8">
      <div className="px-6 py-5 border-b border-white/10 flex items-center space-x-3">
        <div className="bg-indigo-500/20 p-2 rounded-md">
          <PresentationChartLineIcon className="h-5 w-5 text-indigo-300" />
        </div>
        <div>
          <h2 className="text-base font-semibold leading-6 text-white uppercase tracking-widest">Executive Insight</h2>
          <p className="text-xs text-indigo-200 mt-0.5">Deterministic synthesis structured from active capability load.</p>
        </div>
      </div>
      <div className="px-6 py-5 bg-black/10">
        <ul className="space-y-4">
          {insights.map((insight, idx) => (
            <li key={idx} className="flex">
              <span className="text-indigo-400 mr-3 hidden sm:inline">•</span>
              <p className="text-sm text-gray-100 leading-relaxed font-sans">
                {insight}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
