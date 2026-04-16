'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface RiskScoringFormProps {
  riskId: string;
  initialLikelihood: number;
  initialImpact: number;
  initialResLikelihood?: number | null;
  initialResImpact?: number | null;
  initialEffectiveness?: string | null;
}

export default function RiskScoringForm({ 
  riskId, 
  initialLikelihood, 
  initialImpact,
  initialResLikelihood,
  initialResImpact,
  initialEffectiveness
}: RiskScoringFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    likelihoodScore: initialLikelihood,
    impactScore: initialImpact,
    residualLikelihoodScore: initialResLikelihood || undefined,
    residualImpactScore: initialResImpact || undefined,
    controlEffectiveness: initialEffectiveness || undefined,
  });

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'controlEffectiveness' ? value : parseInt(value)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await jamiFetch(`risks/${riskId}/scoring`, {
        method: 'PATCH',
        body: JSON.stringify(formData)
      });
      router.refresh();
      alert('Risk scoring updated successfully.');
    } catch (err: any) {
      alert(`Failed to update scoring: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6">
      <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Assessment & Scoring</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Inherent Likelihood</label>
            <select 
              name="likelihoodScore" 
              value={formData.likelihoodScore} 
              onChange={handleChange}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
            >
              {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Inherent Impact</label>
            <select 
              name="impactScore" 
              value={formData.impactScore} 
              onChange={handleChange}
              className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
            >
              {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4">
           <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Residual Controls</label>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Residual Likelihood</label>
                <select 
                  name="residualLikelihoodScore" 
                  value={formData.residualLikelihoodScore || ''} 
                  onChange={handleChange}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  <option value="">Not Set</option>
                  {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Residual Impact</label>
                <select 
                  name="residualImpactScore" 
                  value={formData.residualImpactScore || ''} 
                  onChange={handleChange}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  <option value="">Not Set</option>
                  {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
           </div>
           <div className="mt-4">
              <label className="block text-[10px] text-gray-400 mb-1">Control Effectiveness</label>
              <select 
                name="controlEffectiveness" 
                value={formData.controlEffectiveness || ''} 
                onChange={handleChange}
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
              >
                <option value="">Not Assessed</option>
                <option value="VERY_STRONG">Very Strong</option>
                <option value="STRONG">Strong</option>
                <option value="MODERATE">Moderate</option>
                <option value="WEAK">Weak</option>
                <option value="VERY_WEAK">Very Weak</option>
              </select>
           </div>
        </div>

        <div className="flex justify-end pt-2">
          <button 
            type="submit" 
            disabled={loading}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Update Assessment'}
          </button>
        </div>
      </form>
    </div>
  );
}
