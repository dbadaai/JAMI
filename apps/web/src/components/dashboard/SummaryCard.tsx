import React from 'react';

interface SummaryCardProps {
  name: string;
  value: string | number;
  icon: React.ElementType;
  color?: string;
  bg?: string;
  loading?: boolean;
}

export default function SummaryCard({ 
  name, 
  value, 
  icon: Icon, 
  color = 'text-blue-600', 
  bg = 'bg-blue-50',
  loading = false
}: SummaryCardProps) {
  return (
    <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 border border-gray-100 ring-1 ring-black/5 hover:shadow-md transition-shadow">
      <div className="flex items-center">
        <div className={`shrink-0 rounded-md p-3 ${bg}`}>
          <Icon className={`h-6 w-6 ${color}`} aria-hidden="true" />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dt className="truncate text-sm font-medium text-gray-500">{name}</dt>
          <dd className="text-2xl font-bold tracking-tight text-gray-900">
            {loading ? (
              <div className="h-8 bg-gray-200 rounded w-16 animate-pulse mt-1"></div>
            ) : (
              value
            )}
          </dd>
        </div>
      </div>
    </div>
  );
}
