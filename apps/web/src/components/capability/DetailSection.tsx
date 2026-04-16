'use client';

import React from 'react';

interface Props {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function DetailSection({ title, children, className = '' }: Props) {
  return (
    <div className={`bg-white shadow sm:rounded-lg mb-6 border border-gray-200 ${className}`}>
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}

export function DetailRow({ label, value }: { label: string, value: React.ReactNode }) {
  return (
    <div className="py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0 border-b border-gray-100 last:border-0">
      <dt className="text-sm font-medium leading-6 text-gray-900">{label}</dt>
      <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">{value || <span className="text-gray-400 italic">None</span>}</dd>
    </div>
  );
}
