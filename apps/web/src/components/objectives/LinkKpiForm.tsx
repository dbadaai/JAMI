'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface LinkKpiFormProps {
  objectiveId: string;
}

export default function LinkKpiForm({ objectiveId }: LinkKpiFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [kpiId, setKpiId] = useState('');

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kpiId) return;
    
    setLoading(true);
    try {
      await jamiFetch(`objectives/${objectiveId}/link-kpi`, {
        method: 'POST',
        body: JSON.stringify({ kpiId })
      });
      router.refresh();
      setKpiId('');
      alert('KPI Linked!');
    } catch (e) {
      alert('Failed to link KPI. Ensure the ID is valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLink} className="flex items-center gap-2 mt-4 bg-gray-50 p-4 rounded-md">
       <span className="text-sm font-medium text-gray-700">Link Existing KPI:</span>
       <input 
         type="text" 
         required
         placeholder="Enter KPI ID"
         value={kpiId} 
         onChange={(e) => setKpiId(e.target.value)}
         className="w-64 rounded-md border-0 py-1 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-sm sm:leading-6"
       />
       <button 
         type="submit"
         disabled={loading || !kpiId}
         className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-indigo-600 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
       >
         Link KPI
       </button>
    </form>
  );
}
