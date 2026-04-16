import React from 'react';
import { BeakerIcon } from '@heroicons/react/24/outline';

interface ScoreCardProps {
  score: number;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({ score }) => {
  return (
    <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
      <dt className="truncate text-sm font-medium text-gray-500">Total Points</dt>
      <dd className="mt-1 flex items-baseline justify-between md:block lg:flex">
        <div className="flex items-baseline text-2xl font-semibold text-indigo-600">
          {score.toLocaleString()}
          <span className="ml-2 text-sm font-medium text-gray-500">XP</span>
        </div>
        <div className="inline-flex items-baseline rounded-full bg-indigo-100 px-2.5 py-0.5 text-sm font-medium text-indigo-800 md:mt-2 lg:mt-0">
          <BeakerIcon className="-ml-1 mr-0.5 h-4 w-4 flex-shrink-0 self-center text-indigo-500" aria-hidden="true" />
          Active
        </div>
      </dd>
    </div>
  );
};
