import React from 'react';
import Link from 'next/link';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ElementType;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({ title, description, icon: Icon, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="text-center py-20 px-6 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
      {Icon && (
        <div className="mx-auto h-20 w-20 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm mb-6">
            <Icon className="h-10 w-10" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h3>
      <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">{description}</p>
      {actionLabel && actionHref && (
        <div className="mt-8">
          <Link 
            href={actionHref} 
            className="inline-flex items-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 transition-all"
          >
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
