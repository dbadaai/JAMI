import React from 'react';
import RiskBandBadge from './RiskBandBadge';

interface RiskScoreCardProps {
  label: string;
  likelihood: number;
  impact: number;
  score: number | null;
  band: string | null;
}

export default function RiskScoreCard({ label, likelihood, impact, score, band }: RiskScoreCardProps) {
  return (
    <div className="bg-white p-4 shadow ring-1 ring-black/5 rounded-lg border-l-4 border-indigo-500">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">{label}</h3>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <span className="w-16">Likelihood:</span>
            <span className="font-mono font-bold text-gray-900 bg-gray-50 px-2 py-0.5 rounded">{likelihood}</span>
          </div>
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <span className="w-16">Impact:</span>
            <span className="font-mono font-bold text-gray-900 bg-gray-50 px-2 py-0.5 rounded">{impact}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-indigo-600 mb-1">
            {score ?? '-'}
          </div>
          {band && <RiskBandBadge band={band} />}
        </div>
      </div>
    </div>
  );
}
