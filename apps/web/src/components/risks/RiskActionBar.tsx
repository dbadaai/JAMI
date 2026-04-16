'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface RiskActionBarProps {
  riskId: string;
  currentStatus: string;
}

export default function RiskActionBar({ riskId, currentStatus }: RiskActionBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true);
    try {
      await jamiFetch(`risks/${riskId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      router.refresh();
      alert('Risk status updated.');
    } catch (e) {
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    if (!confirm('Are you sure you want to close this risk? This will mark the assessment as finalized.')) return;
    setLoading(true);
    try {
      await jamiFetch(`risks/${riskId}/close`, {
        method: 'POST'
      });
      router.refresh();
      alert('Risk closed.');
    } catch (e) {
      alert('Failed to close risk');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 bg-white p-4 shadow sm:rounded-lg ring-1 ring-black/5 mb-8 justify-between">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Governance:</span>
        <button 
          onClick={() => handleStatusChange('UNDER_REVIEW')}
          disabled={loading || currentStatus === 'UNDER_REVIEW' || currentStatus === 'CLOSED'}
          className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-inset ring-blue-300 hover:bg-blue-50 disabled:opacity-50"
        >
          Under Review
        </button>
        <button 
          onClick={() => handleStatusChange('MITIGATION_IN_PROGRESS')}
          disabled={loading || currentStatus === 'MITIGATION_IN_PROGRESS' || currentStatus === 'CLOSED'}
          className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-yellow-600 shadow-sm ring-1 ring-inset ring-yellow-300 hover:bg-yellow-50 disabled:opacity-50"
        >
          Launch Mitigation
        </button>
        <button 
          onClick={() => handleStatusChange('ESCALATED')}
          disabled={loading || currentStatus === 'ESCALATED' || currentStatus === 'CLOSED'}
          className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-purple-600 shadow-sm ring-1 ring-inset ring-purple-300 hover:bg-purple-50 disabled:opacity-50"
        >
          Escalate
        </button>
      </div>

      <div className="flex items-center gap-2">
         <button 
          onClick={handleClose}
          disabled={loading || currentStatus === 'CLOSED'}
          className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-800 disabled:opacity-50"
        >
          {currentStatus === 'CLOSED' ? 'Risk Finalized' : 'Close Risk cycle'}
        </button>
      </div>
    </div>
  );
}
