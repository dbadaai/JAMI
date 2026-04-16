'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface ObjectiveProgressFormProps {
  objectiveId: string;
  currentProgress: number;
  currentReviewStatus: string;
}

export default function ObjectiveProgressForm({ objectiveId, currentProgress, currentReviewStatus }: ObjectiveProgressFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progressInput, setProgressInput] = useState(currentProgress);
  const [statusInput, setStatusInput] = useState(currentReviewStatus);
  const [reasonInput, setReasonInput] = useState('');

  const handleUpdateProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await jamiFetch(`objectives/${objectiveId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ 
          progressPercent: progressInput,
          reviewStatus: statusInput,
          reason: reasonInput || undefined
        })
      });
      router.refresh();
      alert('Progress updated!');
      setReasonInput('');
    } catch (e) {
      alert('Failed to update progress');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleUpdateProgress} className="flex flex-wrap items-center gap-4 bg-white p-4 shadow sm:rounded-lg ring-1 ring-black/5 mb-8">
      <div className="w-full flex justify-between items-center bg-gray-50 -mx-4 -mt-4 px-4 py-2 border-b border-gray-200 mb-2 rounded-t-lg">
        <h4 className="text-sm font-semibold text-gray-900">Update Performance</h4>
      </div>

      <div className="flex flex-wrap items-end gap-4 w-full">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Progress %</label>
          <input 
            type="number" 
            min="0" max="100" 
            value={progressInput} 
            onChange={(e) => setProgressInput(Number(e.target.value))}
            className="w-20 rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-sm sm:leading-6"
          />
        </div>

        <div>
           <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
           <select 
             value={statusInput} 
             onChange={(e) => setStatusInput(e.target.value)}
             className="block w-40 rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
           >
              <option value="NOT_STARTED">Not Started</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="ON_TRACK">On Track</option>
              <option value="AT_RISK">At Risk</option>
              <option value="OFF_TRACK">Off Track</option>
              <option value="COMPLETED">Completed</option>
           </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-gray-700 mb-1">Reason / Note (Optional)</label>
          <input 
            type="text" 
            value={reasonInput} 
            onChange={(e) => setReasonInput(e.target.value)}
            className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-sm sm:leading-6"
          />
        </div>

        <button 
          type="submit"
          disabled={loading || (progressInput === currentProgress && statusInput === currentReviewStatus && !reasonInput)}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Log Update'}
        </button>
      </div>
    </form>
  );
}
