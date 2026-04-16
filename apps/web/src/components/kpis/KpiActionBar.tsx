'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface KpiActionBarProps {
  kpiId: string;
}

export default function KpiActionBar({ kpiId }: KpiActionBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCreateTask = async () => {
    setLoading(true);
    try {
      const res = await jamiFetch<any>(`kpis/${kpiId}/create-task`, {
        method: 'POST',
        body: JSON.stringify({ title: `KPI Escalation Action: ID#${kpiId.substring(0, 5)}` })
      });
      if (res && res.id) {
         router.push(`/tasks/${res.id}`);
      } else {
         alert('Task Escaplation Triggered!');
      }
    } catch (e) {
      alert('Failed to escalate into Corrective Task. Check logs.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRisk = async () => {
    setLoading(true);
    try {
      const res = await jamiFetch<any>(`risks/from-kpi/${kpiId}`, {
        method: 'POST'
      });
      if (res && res.id) {
         router.push(`/risks/${res.id}`);
      } else {
         router.refresh();
         alert('Risk identification created!');
      }
    } catch (e) {
      alert('Failed to escalate KPI to risk');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 shadow sm:rounded-lg ring-1 ring-black/5 mb-8 text-sm text-gray-700">
      <div className="font-medium">
        Use the data tracking panels below to inject data points or review trend alignment.
      </div>
      <div className="flex gap-2">
        <button 
           onClick={handleCreateTask}
           disabled={loading}
           className="rounded-md bg-yellow-50 px-3 py-1.5 text-sm font-semibold text-yellow-700 shadow-sm ring-1 ring-inset ring-yellow-600 hover:bg-yellow-100 disabled:opacity-50"
         >
           Trigger Corrective Task
         </button>
         <button 
           onClick={handleCreateRisk}
           disabled={loading}
           className="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-indigo-600 shadow-sm ring-1 ring-inset ring-indigo-300 hover:bg-indigo-50 disabled:opacity-50"
         >
           Identify Operational Risk
         </button>
      </div>
    </div>
  );
}
