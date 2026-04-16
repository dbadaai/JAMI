import React from 'react';

type RiskBand = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' | string;

export default function RiskBandBadge({ band }: { band: RiskBand }) {
  let colorClass = 'bg-gray-100 text-gray-800 ring-gray-500/10';
  
  if (!band) return null;

  const normalized = band.toUpperCase();

  switch (normalized) {
    case 'LOW':
      colorClass = 'bg-gray-100 text-gray-600 ring-gray-500/10';
      break;
    case 'MODERATE':
      colorClass = 'bg-yellow-50 text-yellow-800 ring-yellow-600/20';
      break;
    case 'HIGH':
      colorClass = 'bg-orange-50 text-orange-700 ring-orange-600/20';
      break;
    case 'CRITICAL':
      colorClass = 'bg-red-50 text-red-700 ring-red-600/10';
      break;
  }

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset ${colorClass}`}>
      {normalized}
    </span>
  );
}
