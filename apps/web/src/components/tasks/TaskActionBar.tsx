'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface TaskActionBarProps {
  taskId: string;
  currentStatus: string;
  currentProgress: number;
}

export default function TaskActionBar({ taskId, currentStatus, currentProgress }: TaskActionBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progressInput, setProgressInput] = useState(currentProgress);

  const handleUpdateProgress = async () => {
    setLoading(true);
    try {
      await jamiFetch(`tasks/${taskId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ completionPercent: progressInput })
      });
      router.refresh();
      alert('Progress updated!');
    } catch (e) {
      alert('Failed to update progress');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true);
    try {
      await jamiFetch(`tasks/${taskId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      router.refresh();
    } catch (e) {
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 bg-white p-4 shadow sm:rounded-lg ring-1 ring-black/5 mb-8">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">Progress %</label>
        <input 
          type="number" 
          min="0" max="100" 
          value={progressInput} 
          onChange={(e) => setProgressInput(Number(e.target.value))}
          className="w-20 rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-sm sm:leading-6"
        />
        <button 
          onClick={handleUpdateProgress} 
          disabled={loading || progressInput === currentProgress}
          className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
        >
          Save
        </button>
      </div>

      <div className="h-6 w-px bg-gray-200 hidden sm:block"></div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Actions:</span>
        <button 
          onClick={() => handleStatusChange('IN_PROGRESS')}
          disabled={loading || currentStatus === 'IN_PROGRESS'}
          className="rounded-md bg-blue-50 px-2.5 py-1.5 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-inset ring-blue-300 hover:bg-blue-100 disabled:opacity-50"
        >
          Start
        </button>
        <button 
          onClick={() => handleStatusChange('COMPLETED')}
          disabled={loading || currentStatus === 'COMPLETED'}
          className="rounded-md bg-green-50 px-2.5 py-1.5 text-sm font-semibold text-green-600 shadow-sm ring-1 ring-inset ring-green-300 hover:bg-green-100 disabled:opacity-50"
        >
          Mark Completed
        </button>
        <button 
          onClick={() => handleStatusChange('CLOSED')}
          disabled={loading || currentStatus === 'CLOSED'}
          className="rounded-md bg-gray-50 px-2.5 py-1.5 text-sm font-semibold text-gray-600 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-100 disabled:opacity-50"
        >
          Close Task
        </button>
      </div>
    </div>
  );
}
