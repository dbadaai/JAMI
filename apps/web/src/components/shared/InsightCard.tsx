import React from 'react';
import { SparklesIcon } from '@heroicons/react/24/outline';

interface InsightCardProps {
  title?: string;
  sourceLabel?: string;
  insights: { label: string; value: React.ReactNode }[];
}

export default function InsightCard({ 
  title = "Intelligence Assessment", 
  sourceLabel = "AI ASSISTANT",
  insights 
}: InsightCardProps) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-5 mb-8 shadow-sm">
      <div className="flex items-center space-x-2 text-indigo-600 mb-4">
        <SparklesIcon className="w-5 h-5 flex-shrink-0" />
        <h3 className="text-sm font-semibold tracking-wide uppercase">{sourceLabel}</h3>
        {title && <span className="text-sm font-medium text-indigo-900 border-l border-indigo-200 pl-2 ml-2">{title}</span>}
      </div>
      
      <dl className="mt-2 divide-y divide-indigo-100">
        {insights.map((item, idx) => (
          <div key={idx} className="py-3 flex flex-col sm:flex-row sm:space-x-4">
            <dt className="text-xs font-semibold text-indigo-800 w-1/4 uppercase tracking-wider mb-1 sm:mb-0">
              {item.label}
            </dt>
            <dd className="text-sm text-indigo-950 flex-1">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
