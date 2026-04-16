import React from 'react';
import Link from 'next/link';
import { BeakerIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface GamificationSummaryWidgetProps {
  score: {
    totalPoints: number;
    level: number;
  };
  rank?: number;
}

export const GamificationSummaryWidget: React.FC<GamificationSummaryWidgetProps> = ({ 
  score, 
  rank 
}) => {
  return (
    <div className="flex flex-col bg-white overflow-hidden shadow rounded-lg border border-indigo-50">
      <div className="p-5 flex-1">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
            <BeakerIcon className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">My Standing</dt>
              <dd>
                <div className="text-lg font-bold text-gray-900">Level {score.level}</div>
              </dd>
            </dl>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
             <span className="text-gray-500">Points</span>
             <span className="font-bold text-indigo-600">{score.totalPoints.toLocaleString()}</span>
          </div>
          {rank && (
            <div className="flex justify-between text-sm">
               <span className="text-gray-500">Global Rank</span>
               <span className="font-bold text-gray-900">#{rank}</span>
            </div>
          )}
        </div>
      </div>
      <div className="bg-gray-50 px-5 py-3">
        <div className="text-sm">
          <Link href="/gamification/me" className="font-medium text-indigo-600 hover:text-indigo-500 flex items-center">
            View Journey
            <ChevronRightIcon className="ml-1 h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};
