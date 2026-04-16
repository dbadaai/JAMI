import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { LeaderboardTable } from '@/components/gamification/LeaderboardTable';
import { jamiFetch } from '@/lib/api';
import { ChartBarIcon, FunnelIcon } from '@heroicons/react/24/outline';

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const departmentId = params.departmentId as string | undefined;
  const teamId = params.teamId as string | undefined;

  let leaderboard: any[] = [];
  let me: any = null;

  try {
    [leaderboard, me] = await Promise.all([
      jamiFetch<any[]>('/gamification/leaderboard', { params: { departmentId, teamId } }),
      jamiFetch<any>('/gamification/score/me'),
    ]);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Leaderboard" 
        description="See who is leading the enterprise in behavioral performance and achievements." 
      />

      {/* Filters (Mock UI for now) */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <FunnelIcon className="h-4 w-4" />
          <span>Filters:</span>
          <span className="bg-white border rounded px-2 py-1">All Departments</span>
          <span className="bg-white border rounded px-2 py-1">All Teams</span>
        </div>
        <div className="text-xs text-gray-400">
          Updates every 10 seconds.
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Top 3 Spotlight */}
        <div className="lg:col-span-1 space-y-4">
           <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
              <h3 className="text-sm font-bold uppercase tracking-wider opacity-75 mb-4">Champions Circle</h3>
              {leaderboard.slice(0, 3).map((item, idx) => (
                <div key={item.personId} className="flex items-center space-x-3 mb-4 last:mb-0">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg shadow-inner ${
                    idx === 0 ? 'bg-yellow-400 text-yellow-900' : 
                    idx === 1 ? 'bg-gray-200 text-gray-700' : 
                    'bg-orange-400 text-orange-900'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-sm truncate w-32">{item.fullName}</div>
                    <div className="text-[10px] opacity-75">Level {item.level} • {item.points} XP</div>
                  </div>
                </div>
              ))}
              {leaderboard.length === 0 && <div className="text-sm opacity-50 italic">Waiting for champions...</div>}
           </div>

           <div className="bg-white rounded-xl p-6 shadow border border-gray-100">
              <h3 className="text-gray-500 text-xs font-bold uppercase mb-2">My Standing</h3>
              <div className="flex items-end space-x-2">
                <span className="text-3xl font-black text-indigo-600">
                  {leaderboard.find(l => l.personId === me?.personId)?.rank || '-'}
                </span>
                <span className="text-gray-400 text-sm pb-1">/ {leaderboard.length}</span>
              </div>
           </div>
        </div>

        {/* Main Table */}
        <div className="lg:col-span-3">
          <LeaderboardTable 
            data={leaderboard} 
            highlightMePersonId={me?.personId} 
          />
        </div>
      </div>
    </div>
  );
}
