import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { ScoreCard } from '@/components/gamification/ScoreCard';
import { LevelProgress } from '@/components/gamification/LevelProgress';
import { BadgeCard } from '@/components/gamification/BadgeCard';
import { jamiFetch } from '@/lib/api';
import { TrophyIcon, ClockIcon } from '@heroicons/react/24/outline';

export default async function MyGamificationPage() {
  let scoreData = { totalPoints: 0, level: 1 };
  let transactions: any[] = [];
  let badges: any[] = [];

  try {
    [scoreData, transactions, badges] = await Promise.all([
      jamiFetch<any>('/gamification/score/me'),
      jamiFetch<any[]>('/gamification/transactions/me'),
      jamiFetch<any[]>('/gamification/badges/me'),
    ]);
  } catch (error) {
    console.error('Error fetching gamification data:', error);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="My Journey" 
        description="Track your performance, achievements, and behavioral rewards." 
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-10">
        <ScoreCard score={scoreData.totalPoints} />
        <LevelProgress 
          level={scoreData.level} 
          currentPoints={scoreData.totalPoints} 
          pointsPerLevel={100} 
        />
        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
          <dt className="truncate text-sm font-medium text-gray-500">Badges Earned</dt>
          <dd className="mt-1 flex items-baseline text-2xl font-semibold text-yellow-600">
            {badges.length}
            <TrophyIcon className="ml-2 h-6 w-6 text-yellow-400" />
          </dd>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* badges Preview */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow sm:rounded-lg p-6">
            <h2 className="text-base font-semibold leading-7 text-gray-900 mb-4 flex items-center">
              <TrophyIcon className="h-5 w-5 mr-2 text-indigo-500" />
              Recent Badges
            </h2>
            {badges.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {badges.slice(0, 4).map((badgeRecord) => (
                  <BadgeCard 
                    key={badgeRecord.id} 
                    badge={badgeRecord.badge} 
                    awardedAt={badgeRecord.awardedAt} 
                  />
                ))}
              </div>
            ) : (
              <div className="py-10 text-center border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-500">
                Complete tasks and contribute to earn your first badge!
              </div>
            )}
          </div>

          <div className="mt-8 bg-white shadow sm:rounded-lg p-6">
            <h2 className="text-base font-semibold leading-7 text-gray-900 mb-4 flex items-center">
              <ClockIcon className="h-5 w-5 mr-2 text-indigo-500" />
              Recent Activity
            </h2>
            <div className="flow-root">
              <ul role="list" className="-mb-8">
                {transactions.map((tx, idx) => (
                  <li key={tx.id}>
                    <div className="relative pb-8">
                      {idx !== transactions.length - 1 ? (
                        <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center ring-8 ring-white">
                            <span className="text-xs font-bold text-indigo-600">+{tx.points}</span>
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                          <div>
                            <p className="text-sm text-gray-500">
                              {tx.referenceNote || tx.eventType.replace(/_/g, ' ')}
                            </p>
                          </div>
                          <div className="whitespace-nowrap text-right text-xs text-gray-400">
                            <time dateTime={tx.createdAt}>{new Date(tx.createdAt).toLocaleDateString()}</time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
                {transactions.length === 0 && (
                  <div className="text-center text-sm text-gray-400 italic">No points recorded yet.</div>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Info Column */}
        <div className="space-y-6">
           <div className="bg-indigo-600 rounded-lg shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-2">How to earn points?</h3>
              <ul className="text-sm space-y-3 opacity-90">
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  Complete assigned tasks on time.
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  Submit constructive feedback.
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  Complete training programs.
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  Improve your competency ratings.
                </li>
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
}
