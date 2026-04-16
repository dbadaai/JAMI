'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';
import EntitySelector from '@/components/shared/EntitySelector';

export default function KpiForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    category: '',
    unitOfMeasure: 'Percentage',
    directionType: 'HIGHER_IS_BETTER',
    targetValue: '',
    warningThreshold: '',
    criticalThreshold: '',
    baselineValue: '',
    reportingFrequency: 'MONTHLY',
    dataSourceType: 'MANUAL',
    ownerPersonId: '', 
    objectiveId: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEntityChange = (name: string, id: string) => {
    setFormData({ ...formData, [name]: id });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      if (!formData.ownerPersonId) throw new Error('Owner is required');

      const payload = {
        ...formData,
        targetValue: parseFloat(formData.targetValue),
        warningThreshold: formData.warningThreshold ? parseFloat(formData.warningThreshold) : undefined,
        criticalThreshold: formData.criticalThreshold ? parseFloat(formData.criticalThreshold) : undefined,
        baselineValue: formData.baselineValue ? parseFloat(formData.baselineValue) : undefined,
        objectiveId: formData.objectiveId.trim() === '' ? undefined : formData.objectiveId.trim()
      };

      const result = await jamiFetch<any>('kpis', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      router.push(`/kpis/${result.id}`);
    } catch (err: any) {
      alert(`Error creating KPI: ${err.message}`);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10 bg-white p-8 shadow-sm border border-slate-200 rounded-3xl max-w-4xl">
      <div className="space-y-6">
        <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Metadata & Definition</h2>
        
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
          <div className="sm:col-span-1">
            <label htmlFor="name" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">KPI Name *</label>
            <input required type="text" name="name" id="name" value={formData.name} onChange={handleChange} placeholder="e.g. Monthly Recurring Revenue" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="code" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Unique Identifier (Code) *</label>
            <input required type="text" name="code" id="code" value={formData.code} onChange={handleChange} placeholder="e.g. FIN-MRR-01" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>
          
          <div className="sm:col-span-2">
            <label htmlFor="description" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Definition & Calculation Logic</label>
            <textarea name="description" id="description" rows={2} value={formData.description} onChange={handleChange} placeholder="How is this metric derived? What does it include/exclude?" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all"></textarea>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="category" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Business Category</label>
            <input type="text" name="category" id="category" value={formData.category} onChange={handleChange} placeholder="Financial, Commercial, Ops..." className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="reportingFrequency" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Review Cycle</label>
            <select name="reportingFrequency" id="reportingFrequency" value={formData.reportingFrequency} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
              <option value="QUARTERLY">Quarterly</option>
              <option value="YEARLY">Yearly</option>
              <option value="AD_HOC">Ad Hoc</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <EntitySelector 
              label="Accountable Owner"
              endpoint="organization/people"
              value={formData.ownerPersonId}
              onChange={(id) => handleEntityChange('ownerPersonId', id)}
              placeholder="Select owner..."
              required
              displayField="fullName"
              subField="primaryEmail"
            />
          </div>

          <div className="sm:col-span-1">
            <EntitySelector 
              label="Strategic Objective"
              endpoint="objectives"
              value={formData.objectiveId}
              onChange={(id) => handleEntityChange('objectiveId', id)}
              placeholder="Link to objective (optional)"
              displayField="title"
              subField="objectiveType"
            />
          </div>
        </div>
      </div>

      <div className="pt-10 border-t border-slate-100 space-y-8">
        <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Targets & Performance Thresholds</h3>

        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
          <div className="sm:col-span-1">
            <label htmlFor="unitOfMeasure" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Unit of Measure *</label>
            <input required type="text" name="unitOfMeasure" id="unitOfMeasure" value={formData.unitOfMeasure} onChange={handleChange} placeholder="$, %, count, hrs" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="directionType" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Performance Direction</label>
            <select name="directionType" id="directionType" value={formData.directionType} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="HIGHER_IS_BETTER">Higher is Better</option>
              <option value="LOWER_IS_BETTER">Lower is Better</option>
              <option value="RANGE_BASED">Range Based</option>
              <option value="EXACT_MATCH">Exact Match</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="baselineValue" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Historic Baseline</label>
            <input type="number" step="any" name="baselineValue" id="baselineValue" value={formData.baselineValue} onChange={handleChange} placeholder="0.00" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="targetValue" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Target Value *</label>
            <input required type="number" step="any" name="targetValue" id="targetValue" value={formData.targetValue} onChange={handleChange} placeholder="0.00" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="warningThreshold" className="block text-xs font-bold text-amber-600 uppercase tracking-widest mb-1.5">Warning Threshold (Amber)</label>
            <input type="number" step="any" name="warningThreshold" id="warningThreshold" value={formData.warningThreshold} onChange={handleChange} placeholder="Threshold for intervention..." className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-amber-500 focus:ring-amber-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="criticalThreshold" className="block text-xs font-bold text-rose-600 uppercase tracking-widest mb-1.5">Critical Threshold (Red)</label>
            <input type="number" step="any" name="criticalThreshold" id="criticalThreshold" value={formData.criticalThreshold} onChange={handleChange} placeholder="Immediate escalation trigger..." className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-rose-500 focus:ring-rose-500 shadow-sm transition-all" />
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100 flex justify-end items-center gap-x-4">
        <button type="button" onClick={() => router.back()} className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">Discard</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-indigo-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center">
            {submitting ? 'Finalizing...' : 'Establish Metric Registry'}
        </button>
      </div>
    </form>
  );
}
