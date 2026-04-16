'use client';

import React, { useState } from 'react';
import { GapBadge } from '@/components/capability/GapBadge';
import { LevelBadge } from '@/components/capability/LevelBadge';
import { AssessmentFormModal } from '@/components/capability/AssessmentFormModal';

interface ProfileCompetencyListProps {
  personId: string;
  requirements: any[];
}

export function ProfileCompetencyList({ personId, requirements }: ProfileCompetencyListProps) {
  const [assessingTarget, setAssessingTarget] = useState<string | null>(null);

  if (!requirements || requirements.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
        <h3 className="text-sm font-medium text-gray-900">No capabilities required</h3>
        <p className="mt-1 text-sm text-gray-500">This user does not have any role-based competency requirements configured.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden bg-white shadow sm:rounded-lg border border-gray-200">
        <ul role="list" className="divide-y divide-gray-200">
          {requirements.map((req) => (
            <li key={req.id}>
              <div className="flex items-center px-4 py-4 sm:px-6 hover:bg-gray-50">
                <div className="flex min-w-0 flex-1 items-center">
                  <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-4 md:gap-4 items-center">
                    <div>
                      <p className="truncate text-sm font-medium text-indigo-600">{req.competency.title}</p>
                      <p className="mt-1 flex items-center text-xs text-gray-500">
                        {req.competency.competencyType.replace('_', ' ')}
                      </p>
                    </div>
                    
                    <div className="hidden md:block">
                      <p className="text-xs text-gray-500 mb-1">Required Base</p>
                      <LevelBadge level={req.requiredLevel} />
                    </div>

                    <div className="hidden md:block">
                      <p className="text-xs text-gray-500 mb-1">Current State</p>
                      <LevelBadge level={req.currentLevel} />
                    </div>

                    <div className="hidden md:block">
                      <GapBadge status={req.gapStatus} />
                    </div>
                  </div>
                </div>
                <div>
                  <button
                    onClick={() => setAssessingTarget(req.competencyId)}
                    className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                  >
                    Evaluate
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {assessingTarget && (
        <AssessmentFormModal 
          personId={personId}
          competencyId={assessingTarget}
          onCancel={() => setAssessingTarget(null)}
          onSuccess={() => setAssessingTarget(null)}
        />
      )}
    </>
  );
}
