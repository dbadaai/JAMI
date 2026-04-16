'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';
import EntitySelector from '@/components/shared/EntitySelector';

export default function RiskForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    riskCategory: 'OPERATIONAL',
    riskSubcategory: '',
    sourceType: 'MANUAL',
    ownerPersonId: '',
    sponsorPersonId: '',
    likelihoodScore: 3,
    impactScore: 3,
    targetDate: '',
    reviewDate: '',
    existingControls: '',
    treatmentPlan: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: (name === 'likelihoodScore' || name === 'impactScore') ? parseInt(value) : value 
    }));
  };

  const handleEntityChange = (name: string, id: string) => {
    setFormData(prev => ({ ...prev, [name]: id }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      if (!formData.ownerPersonId) throw new Error('Owner is required');

      const payload = {
        ...formData,
        targetDate: formData.targetDate ? new Date(formData.targetDate).toISOString() : undefined,
        reviewDate: formData.reviewDate ? new Date(formData.reviewDate).toISOString() : undefined,
        sponsorPersonId: formData.sponsorPersonId || undefined,
        riskSubcategory: formData.riskSubcategory || undefined,
      };

      const result = await jamiFetch<any>('risks', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      router.push(`/risks/${result.id}`);
    } catch (err: any) {
      alert(`Error identifying risk: ${err.message}`);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10 bg-white p-8 shadow-sm border border-slate-200 rounded-3xl max-w-4xl">
      <div className="space-y-6">
        <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">General Information</h2>
        
        <div>
          <label htmlFor="title" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Risk Title *</label>
          <div className="mt-2 text-slate-400">
            <input required type="text" name="title" id="title" value={formData.title} onChange={handleChange} placeholder="e.g. Failure of Q4 data migration pipeline" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Threat Scenario & Consequence</label>
          <div className="mt-2 text-slate-400">
            <textarea required name="description" id="description" rows={3} value={formData.description} onChange={handleChange} placeholder="Describe the hazard, trigger, and potential business impact..." className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all"></textarea>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-3">
          <div>
            <label htmlFor="riskCategory" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Category</label>
            <select name="riskCategory" id="riskCategory" value={formData.riskCategory} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="STRATEGIC">Strategic</option>
              <option value="OPERATIONAL">Operational</option>
              <option value="FINANCIAL">Financial</option>
              <option value="COMPLIANCE">Compliance</option>
              <option value="PEOPLE">People</option>
              <option value="TECHNOLOGY">Technology</option>
              <option value="PROJECT">Project</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="riskSubcategory" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Sub-category</label>
            <input type="text" name="riskSubcategory" id="riskSubcategory" value={formData.riskSubcategory} onChange={handleChange} placeholder="e.g. Data Integrity" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div>
            <label htmlFor="sourceType" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Source</label>
            <select name="sourceType" id="sourceType" value={formData.sourceType} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="MANUAL">Manual Identification</option>
              <option value="AUDIT">Audit Finding</option>
              <option value="INCIDENT">Incident Analysis</option>
              <option value="INSPECTION">Inspection</option>
              <option value="SYSTEM">Automated System</option>
            </select>
          </div>
        </div>
      </div>

      <div className="pt-10 border-t border-slate-100 grid grid-cols-1 gap-x-12 gap-y-10 sm:grid-cols-2">
        <div className="space-y-8">
           <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Risk Assessment</h3>
           <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Likelihood (1-5)</label>
                <select name="likelihoodScore" value={formData.likelihoodScore} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
                   {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Impact (1-5)</label>
                <select name="impactScore" value={formData.impactScore} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
                   {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
           </div>
           <div className="p-5 bg-indigo-50 rounded-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Inherent Inherent Score</span>
              <span className="text-2xl font-black text-indigo-900">{formData.likelihoodScore * formData.impactScore}</span>
           </div>
        </div>

        <div className="space-y-8">
           <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Ownership & Stewardship</h3>
           <div className="space-y-6">
              <EntitySelector 
                label="Risk Owner"
                endpoint="organization/people"
                value={formData.ownerPersonId}
                onChange={(id) => handleEntityChange('ownerPersonId', id)}
                placeholder="Select accountable owner..."
                required
                displayField="fullName"
                subField="jobTitle"
              />
              <EntitySelector 
                label="Executive Sponsor"
                endpoint="organization/people"
                value={formData.sponsorPersonId}
                onChange={(id) => handleEntityChange('sponsorPersonId', id)}
                placeholder="Assign executive sponsor..."
                displayField="fullName"
                subField="jobTitle"
              />
           </div>
        </div>
      </div>

      <div className="pt-10 border-t border-slate-100 space-y-8">
        <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Mitigation Strategy</h3>
        <div className="grid grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-x-8">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Current Controls</label>
            <textarea name="existingControls" rows={3} value={formData.existingControls} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" placeholder="What mechanisms are currently managing this risk?" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Proposed Treatment</label>
            <textarea name="treatmentPlan" rows={3} value={formData.treatmentPlan} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" placeholder="Actionable steps to reduce risk exposure..." />
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100 flex justify-end items-center gap-x-4">
        <button type="button" onClick={() => router.back()} className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">Discard</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-indigo-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center">
            {submitting ? 'Cataloging...' : 'Register Risk Profile'}
        </button>
      </div>
    </form>
  );
}
