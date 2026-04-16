import React from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}

export default function PageHeader({ title, description, children, backHref, backLabel }: PageHeaderProps) {
  return (
    <div className="pb-8 border-b border-slate-100 mb-8">
      {backHref && (
        <Link 
          href={backHref}
          className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-indigo-600 mb-4 group transition-colors"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5 mr-1.5 group-hover:-translate-x-1 transition-transform" />
          {backLabel || 'Back to List'}
        </Link>
      )}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div className="sm:flex-auto">
          <h1 className="text-3xl font-black leading-tight text-slate-900 tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="mt-2 text-sm font-semibold text-slate-500 leading-relaxed max-w-2xl">
              {description}
            </p>
          )}
        </div>
        <div className="mt-4 flex sm:ml-4 sm:mt-0 gap-x-3">
          {children}
        </div>
      </div>
    </div>
  );
}
