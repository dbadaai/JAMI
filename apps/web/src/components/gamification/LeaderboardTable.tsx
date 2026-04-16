import React from 'react';
import { TrophyIcon } from '@heroicons/react/24/solid';

interface LeaderboardEntry {
  rank: number;
  personId: string;
  fullName: string;
  points: number;
  level: number;
  departmentId?: string;
  teamId?: string;
}

interface LeaderboardTableProps {
  data: LeaderboardEntry[];
  highlightMePersonId?: string;
}

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ 
  data, 
  highlightMePersonId 
}) => {
  return (
    <div className="overflow-hidden bg-white shadow sm:rounded-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Rank
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Person
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Level
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Score
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {data.map((entry) => {
            const isMe = entry.personId === highlightMePersonId;
            return (
              <tr key={entry.personId} className={isMe ? 'bg-indigo-50' : ''}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                  <div className="flex items-center">
                    {entry.rank <= 3 ? (
                      <TrophyIcon className={`h-4 w-4 mr-1 ${
                        entry.rank === 1 ? 'text-yellow-400' :
                        entry.rank === 2 ? 'text-gray-400' :
                        'text-orange-400'
                      }`} />
                    ) : null}
                    {entry.rank}
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                  <div className="flex flex-col">
                    <span className={isMe ? 'font-bold text-indigo-700' : 'font-medium'}>
                      {entry.fullName}
                    </span>
                    {isMe && <span className="text-[10px] text-indigo-500 uppercase font-bold">You</span>}
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-center">
                  <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                    Lvl {entry.level}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-bold text-indigo-600">
                  {entry.points.toLocaleString()}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {data.length === 0 && (
        <div className="py-10 text-center text-sm text-gray-500 italic">
          No ranking data available for this view.
        </div>
      )}
    </div>
  );
};
