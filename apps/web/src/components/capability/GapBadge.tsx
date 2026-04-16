import React from 'react';

type GapStatus = 'NO_GAP' | 'MINOR_GAP' | 'MAJOR_GAP' | 'NOT_ASSESSED';

interface Props {
  status: GapStatus;
  className?: string;
}

export function GapBadge({ status, className = '' }: Props) {
  let bgColor = 'bg-gray-100 text-gray-800 border-gray-200';
  let label = status.replace('_', ' ');

  if (status === 'NO_GAP') {
    bgColor = 'bg-green-50 text-green-700 border-green-200';
  } else if (status === 'MINOR_GAP') {
    bgColor = 'bg-yellow-50 text-yellow-700 border-yellow-200';
  } else if (status === 'MAJOR_GAP') {
    bgColor = 'bg-red-50 text-red-700 border-red-200';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${bgColor} ${className}`}>
      {label}
    </span>
  );
}
