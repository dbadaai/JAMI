'use client';

import React from 'react';
import Link from 'next/link';

interface TrainingProgramListProps {
  programs: any[];
}

export function TrainingProgramList({ programs }: TrainingProgramListProps) {
  if (!programs || programs.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
        <h3 className="text-sm font-medium text-gray-900">No training programs found</h3>
        <p className="mt-1 text-sm text-gray-500">Designate the corporate curriculum to surface here.</p>
        <div className="mt-6">
          <Link href="/training-programs/new" className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
            Create Master Link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-white shadow sm:rounded-lg border border-gray-200">
      <ul role="list" className="divide-y divide-gray-200">
        {programs.map((prog) => (
          <li key={prog.id}>
            <Link href={`/training-programs/${prog.id}`} className="block hover:bg-gray-50">
              <div className="flex items-center px-4 py-4 sm:px-6">
                <div className="flex min-w-0 flex-1 items-center">
                  <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-4 md:gap-4 items-center">
                    <div className="col-span-2">
                      <p className="truncate text-sm font-medium text-indigo-600">{prog.title}</p>
                      <p className="mt-1 flex items-center text-xs text-gray-500">
                        {prog.code} • {prog.providerName || 'Internal'}
                      </p>
                    </div>
                    
                    <div className="hidden md:block">
                      <p className="text-xs font-semibold text-gray-900">{prog.deliveryMode.replace('_', ' ')}</p>
                      <p className="text-xs text-gray-500">{prog.durationHours ? `${prog.durationHours} hrs` : 'Flexible'}</p>
                    </div>

                    <div className="hidden md:flex flex-col gap-1 items-start">
                      {prog.mandatoryFlag && (
                         <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700 border border-red-200">Mandatory</span>
                      )}
                      {prog.certificationProvidedFlag && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">Certified</span>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
