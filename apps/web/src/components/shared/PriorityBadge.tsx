import React from 'react';

type PriorityType = 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW' | 'CRITICAL' | string;

export default function PriorityBadge({ priority }: { priority: PriorityType }) {
  let colorClass = 'bg-gray-50 text-gray-600 ring-gray-500/10';

  switch (priority.toUpperCase()) {
    case 'URGENT':
    case 'CRITICAL':
      colorClass = 'bg-red-50 text-red-700 ring-red-600/10';
      break;
    case 'HIGH':
      colorClass = 'bg-orange-50 text-orange-700 ring-orange-600/10';
      break;
    case 'MEDIUM':
      colorClass = 'bg-blue-50 text-blue-700 ring-blue-700/10';
      break;
    case 'LOW':
      colorClass = 'bg-gray-50 text-gray-600 ring-gray-500/10';
      break;
  }

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${colorClass}`}>
      {priority}
    </span>
  );
}
