import React from 'react';

interface MetricDistributionCardProps {
  title: string;
  description?: string;
  metrics: { label: string; count: number; colorClass: string; bgClass: string }[];
  totalLabel?: string;
  totalValue?: number;
}

export default function MetricDistributionCard({ 
  title, 
  description, 
  metrics,
  totalLabel = "Total",
  totalValue
}: MetricDistributionCardProps) {
  const sum = totalValue !== undefined ? totalValue : metrics.reduce((acc, m) => acc + m.count, 0);

  return (
    <div className="bg-white overflow-hidden shadow ring-1 ring-black/5 sm:rounded-lg p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
        </div>
        {(sum > 0 || totalValue !== undefined) && (
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">{sum}</p>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">{totalLabel}</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col space-y-3">
        {metrics.map((metric, idx) => {
          const width = sum > 0 ? `${Math.max((metric.count / sum) * 100, 2)}%` : '0%';
          return (
            <div key={idx} className="relative">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-gray-700">{metric.label}</span>
                <span className="text-gray-900 font-semibold">{metric.count}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${metric.bgClass}`} 
                  style={{ width }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
