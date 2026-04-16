'use client';

import React from 'react';
import Link from 'next/link';

interface CompetencyListProps {
  competencies: any[];
}

export function CompetencyList({ competencies }: CompetencyListProps) {
  if (!competencies || competencies.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
        <h3 className="text-sm font-medium text-gray-900">No competencies found</h3>
        <p className="mt-1 text-sm text-gray-500">Configure your organizational capability framework.</p>
        <div className="mt-6">
          <Link href="/competencies/new" className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
            Create Competency
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-white shadow sm:rounded-lg border border-gray-200">
      <ul role="list" className="divide-y divide-gray-200">
        {competencies.map((comp) => (
          <li key={comp.id}>
            <Link href={`/competencies/${comp.id}`} className="block hover:bg-gray-50">
              <div className="flex items-center px-4 py-4 sm:px-6">
                <div className="flex min-w-0 flex-1 items-center">
                  <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-3 md:gap-4">
                    <div>
                      <p className="truncate text-sm font-medium text-indigo-600">{comp.title}</p>
                      <p className="mt-2 flex items-center text-sm text-gray-500">
                        <span className="truncate">{comp.code}</span>
                      </p>
                    </div>
                    <div className="hidden md:block">
                      <div>
                        <p className="text-sm text-gray-900">{comp.category || 'General'}</p>
                        <p className="mt-2 flex items-center text-sm text-gray-500">
                          {comp.competencyType.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    <div className="hidden md:block">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${comp.status === 'ACTIVE' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                        {comp.status}
                      </span>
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
