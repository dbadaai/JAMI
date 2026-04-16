'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface FeedbackActionBarProps {
  feedbackId: string;
  currentStatus: string;
}

export default function FeedbackActionBar({ feedbackId, currentStatus }: FeedbackActionBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true);
    try {
      await jamiFetch(`feedback/${feedbackId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ reviewStatus: newStatus })
      });
      router.refresh();
    } catch (e) {
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (type: string) => {
    setLoading(true);
    try {
      await jamiFetch(`feedback/${feedbackId}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ resolutionType: type })
      });
      router.refresh();
    } catch (e) {
      alert('Failed to resolve feedback');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    setLoading(true);
    try {
      const res = await jamiFetch<any>(`feedback/${feedbackId}/create-task`, {
        method: 'POST',
        body: JSON.stringify({ title: `Action: Feedback #${feedbackId.substring(0, 5)}` })
      });
      if (res && res.task?.id) {
         router.push(`/tasks/${res.task.id}`);
      } else {
         router.refresh();
         alert('Task created!');
      }
    } catch (e) {
      alert('Failed to create task from feedback');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRisk = async () => {
    setLoading(true);
    try {
      const res = await jamiFetch<any>(`risks/from-feedback/${feedbackId}`, {
        method: 'POST'
      });
      if (res && res.id) {
         router.push(`/risks/${res.id}`);
      } else {
         router.refresh();
         alert('Risk identification created!');
      }
    } catch (e) {
      alert('Failed to escalate feedback to risk');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 bg-white p-4 shadow sm:rounded-lg ring-1 ring-black/5 mb-8 justify-between">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Review:</span>
        <button 
          onClick={() => handleStatusChange('UNDER_REVIEW')}
          disabled={loading || currentStatus === 'UNDER_REVIEW'}
          className="rounded-md bg-blue-50 px-2.5 py-1.5 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-inset ring-blue-300 hover:bg-blue-100 disabled:opacity-50"
        >
          Mark Under Review
        </button>
        <button 
          onClick={() => handleResolve('IMPLEMENTED')}
          disabled={loading || currentStatus === 'RESOLVED'}
          className="rounded-md bg-green-50 px-2.5 py-1.5 text-sm font-semibold text-green-600 shadow-sm ring-1 ring-inset ring-green-300 hover:bg-green-100 disabled:opacity-50"
        >
          Resolve (Implemented)
        </button>
        <button 
          onClick={() => handleStatusChange('CLOSED')}
          disabled={loading || currentStatus === 'CLOSED'}
          className="rounded-md bg-gray-50 px-2.5 py-1.5 text-sm font-semibold text-gray-600 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-100 disabled:opacity-50"
        >
          Close Feedback
        </button>
      </div>

      <div className="flex items-center gap-2">
         <span className="text-sm text-gray-400 italic mr-2 hidden sm:block">Escalation:</span>
         <button 
          onClick={handleCreateTask}
          disabled={loading || currentStatus === 'RESOLVED' || currentStatus === 'CLOSED'}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
        >
          Create Task from Feedback
        </button>
        <button 
          onClick={handleCreateRisk}
          disabled={loading || currentStatus === 'RESOLVED' || currentStatus === 'CLOSED'}
          className="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-indigo-600 shadow-sm ring-1 ring-inset ring-indigo-300 hover:bg-indigo-50 disabled:opacity-50"
        >
          Identify Risk from Feedback
        </button>
      </div>
    </div>
  );
}
