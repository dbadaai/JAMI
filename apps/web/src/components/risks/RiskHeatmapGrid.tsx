'use client';

import React from 'react';

interface HeatmapCell {
  likelihoodScore: number;
  impactScore: number;
  riskCount: number;
  riskIds: string[];
}

interface RiskHeatmapGridProps {
  matrix: HeatmapCell[];
  onCellClick?: (cell: HeatmapCell) => void;
}

export default function RiskHeatmapGrid({ matrix, onCellClick }: RiskHeatmapGridProps) {
  // Helper to get color based on Likelihood * Impact (Band Logic)
  const getCellColor = (likelihood: number, impact: number, count: number) => {
    if (count === 0) return 'bg-gray-50';
    
    const score = likelihood * impact;
    if (score >= 17) return 'bg-red-500 text-white hover:bg-red-600'; // CRITICAL
    if (score >= 10) return 'bg-orange-400 text-white hover:bg-orange-500'; // HIGH
    if (score >= 5) return 'bg-yellow-300 text-gray-900 hover:bg-yellow-400'; // MODERATE
    return 'bg-green-200 text-gray-900 hover:bg-green-300'; // LOW
  };

  const scores = [5, 4, 3, 2, 1]; // Rows (Impact usually y-axis)

  return (
    <div className="bg-white p-6 shadow ring-1 ring-black/5 rounded-xl">
      <div className="flex">
        {/* Y-Axis Label */}
        <div className="flex flex-col justify-around pr-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest [writing-mode:vertical-lr] rotate-180">
          Impact
        </div>
        
        <div className="flex-1">
          <div className="grid grid-cols-5 gap-2">
            {scores.map(impact => (
              <React.Fragment key={`row-${impact}`}>
                {[1, 2, 3, 4, 5].map(likelihood => {
                  const cell = matrix.find(m => m.likelihoodScore === likelihood && m.impactScore === impact) || {
                    likelihoodScore: likelihood,
                    impactScore: impact,
                    riskCount: 0,
                    riskIds: []
                  };
                  
                  return (
                    <button
                      key={`${impact}-${likelihood}`}
                      onClick={() => onCellClick?.(cell)}
                      disabled={cell.riskCount === 0}
                      className={`h-16 w-full rounded-md flex flex-col items-center justify-center transition-all duration-200 ${getCellColor(likelihood, impact, cell.riskCount)} ${cell.riskCount > 0 ? 'shadow-sm cursor-pointer border-2 border-transparent hover:border-white/50' : 'cursor-default opacity-40'}`}
                    >
                      <span className="text-lg font-black">{cell.riskCount}</span>
                      <span className="text-[10px] opacity-70 font-medium">L{likelihood}:I{impact}</span>
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
          
          {/* X-Axis Label */}
          <div className="mt-4 grid grid-cols-5 gap-2 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            { [1,2,3,4,5].map(v => <div key={v}>Likelihood {v}</div>) }
          </div>
          <div className="mt-2 text-center text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">
            Likelihood →
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-200" />
          <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Low (1-4)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-yellow-300" />
          <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Moderate (5-9)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-orange-400" />
          <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">High (10-16)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Critical (17-25)</span>
        </div>
      </div>
    </div>
  );
}
