'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';
import EntitySelector from '@/components/shared/EntitySelector';

export default function ObjectiveForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    objectiveType: 'CORPORATE',
    levelType: 'STRATEGIC',
    priority: 'MEDIUM',
    startDate: '',
    endDate: '',
    ownerPersonId: '', 
    weight: '',
    successCriteria: '',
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
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : new Date().toISOString(),
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : new Date().toISOString(),
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
      };

      const result = await jamiFetch<any>('objectives', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      router.push(`/objectives/${result.id}`);
    } catch (err: any) {
      console.error('Objective creation failed:', err);
      alert(`Error creating objective: ${err.message}`);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 shadow-sm border border-slate-200 rounded-3xl max-w-4xl">
      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Objective Title *</label>
          <div className="mt-2 text-slate-400">
            <input required type="text" name="title" id="title" value={formData.title} onChange={handleChange} placeholder="e.g. Increase recurring revenue by 20%" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Alignment & Context</label>
          <div className="mt-2 text-slate-400">
            <textarea name="description" id="description" rows={3} value={formData.description} onChange={handleChange} placeholder="Strategic rationale for this objective..." className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all"></textarea>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
          <div className="sm:col-span-1">
            <label htmlFor="objectiveType" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Scope</label>
            <select name="objectiveType" id="objectiveType" value={formData.objectiveType} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="CORPORATE">Corporate</option>
              <option value="FUNCTIONAL">Functional</option>
              <option value="DEPARTMENTAL">Departmental</option>
              <option value="TEAM">Team</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="PROJECT">Project</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="levelType" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Impact Level</label>
            <select name="levelType" id="levelType" value={formData.levelType} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="STRATEGIC">Strategic</option>
              <option value="TACTICAL">Tactical</option>
              <option value="OPERATIONAL">Operational</option>
              <option value="PERSONAL">Personal</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="startDate" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Effective Date *</label>
            <input required type="datetime-local" name="startDate" id="startDate" value={formData.startDate} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="endDate" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Target Completion *</label>
            <input required type="datetime-local" name="endDate" id="endDate" value={formData.endDate} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <EntitySelector 
              label="Accountable Owner"
              endpoint="organization/people"
              value={formData.ownerPersonId}
              onChange={(id) => handleEntityChange('ownerPersonId', id)}
              placeholder="Assign to person..."
              required
              displayField="fullName"
              subField="primaryEmail"
            />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="priority" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Priority</label>
            <select name="priority" id="priority" value={formData.priority} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          
          <div className="sm:col-span-2">
            <label htmlFor="successCriteria" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Success Criteria & Definition of Done</label>
            <textarea name="successCriteria" id="successCriteria" rows={2} value={formData.successCriteria} onChange={handleChange} placeholder="How will we measure success?" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all"></textarea>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex justify-end items-center gap-x-4">
        <button type="button" onClick={() => router.back()} className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">Discard</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center">
            {submitting ? (
                <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Establishing...
                </>
            ) : 'Create Objective'}
        </button>
      </div>
    </form>
  );
}
