import React from 'react';

interface DetailSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export default function DetailSection({ title, description, children }: DetailSectionProps) {
  return (
    <div className="overflow-hidden bg-white shadow-sm rounded-3xl border border-slate-200 mb-8">
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
        <h3 className="text-md font-bold text-slate-900 tracking-tight">{title}</h3>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      <div className="px-6 py-6 font-sans">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10">
          {children}
        </dl>
      </div>
    </div>
  );
}

// Helper to render individual data points inside a DetailSection grid
export function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="sm:col-span-1">
      <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{label}</dt>
      <dd className="text-sm font-semibold text-slate-900 leading-snug">{value}</dd>
    </div>
  );
}

export function DetailItemFullWidth({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="sm:col-span-2">
      <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{label}</dt>
      <dd className="text-sm font-semibold text-slate-900 leading-relaxed whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
