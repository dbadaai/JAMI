'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface RiskReviewFormProps {
  riskId: string;
}

export default function RiskReviewForm({ riskId }: RiskReviewFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    reviewStatus: 'ON_TRACK',
    reviewNote: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await jamiFetch(`risks/${riskId}/reviews`, {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      setFormData({ reviewStatus: 'ON_TRACK', reviewNote: '' });
      setShowForm(false);
      router.refresh();
      alert('Risk review submitted.');
    } catch (err: any) {
      alert(`Failed to submit review: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!showForm) {
    return (
      <button 
        onClick={() => setShowForm(true)}
        className="w-full rounded-md bg-white px-3 py-2 text-sm font-semibold text-indigo-600 shadow-sm ring-1 ring-inset ring-indigo-300 hover:bg-indigo-50"
      >
        + Add Risk Review
      </button>
    );
  }

  return (
    <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6 border-t-4 border-indigo-400">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-gray-900">New Risk Review</h3>
        <button onClick={() => setShowForm(false)} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Review Status</label>
          <select 
            value={formData.reviewStatus}
            onChange={(e) => setFormData({ ...formData, reviewStatus: e.target.value })}
            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
          >
            <option value="ON_TRACK">On Track</option>
            <option value="AT_RISK">At Risk</option>
            <option value="OFF_TRACK">Off Track</option>
            <option value="OVERDUE">Overdue</option>
            <option value="COMPLETED">Completed / Validated</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Review Notes</label>
          <textarea 
            rows={3}
            value={formData.reviewNote}
            onChange={(e) => setFormData({ ...formData, reviewNote: e.target.value })}
            placeholder="Describe current findings, control efficacy, or required escalations..."
            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Post Review'}
          </button>
        </div>
      </form>
    </div>
  );
}
