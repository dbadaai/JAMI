'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';
import EntitySelector from '@/components/shared/EntitySelector';

export default function TaskForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    taskType: 'GENERAL',
    assignedToPersonId: '', 
    priority: 'MEDIUM',
    dueDate: '',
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
      // Robust UUID validation for the assignee
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const personId = formData.assignedToPersonId?.trim();

      if (!personId) {
        throw new Error('Please select an Assigned Lead from the dropdown.');
      }

      if (!uuidRegex.test(personId)) {
          console.error('Invalid ID captured from selector:', personId);
          throw new Error('The selected person has an invalid technical ID. Please try selecting them again or re-importing your employee list.');
      }

      const payload: any = {
        title: formData.title.trim(),
        description: formData.description?.trim(),
        taskType: formData.taskType,
        priority: formData.priority,
        assignedToPersonId: personId,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
      };

      console.log('Dispatching Task Payload:', payload);

      const result = await jamiFetch<any>('tasks', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      router.push(`/tasks/${result.id}`);
    } catch (err: any) {
      const errorMessage = Array.isArray(err.message) 
        ? err.message.join(', ') 
        : err.message;
      alert(`Error creating task: ${errorMessage}`);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 shadow-sm border border-slate-200 rounded-3xl max-w-3xl">
      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Action Title *</label>
          <div className="mt-2 text-slate-400">
            <input required type="text" name="title" id="title" value={formData.title} onChange={handleChange} placeholder="e.g. Conduct Q3 risk assessment" className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Task Detail & Instructions</label>
          <div className="mt-2 text-slate-400">
            <textarea name="description" id="description" rows={3} value={formData.description} onChange={handleChange} placeholder="Provide context or step-by-step instructions..." className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all"></textarea>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
          <div className="sm:col-span-1">
            <label htmlFor="taskType" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Task Category</label>
            <select name="taskType" id="taskType" value={formData.taskType} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="GENERAL">General</option>
              <option value="CORRECTIVE_ACTION">Corrective Action</option>
              <option value="PREVENTIVE_ACTION">Preventive Action</option>
              <option value="KPI">KPI Escalation</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="priority" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Urgency</label>
            <select name="priority" id="priority" value={formData.priority} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="dueDate" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Target Completion</label>
            <input type="datetime-local" name="dueDate" id="dueDate" value={formData.dueDate} onChange={handleChange} className="block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all" />
          </div>

          <div className="sm:col-span-1">
            <EntitySelector 
              label="Assigned Lead"
              endpoint="organization/people"
              value={formData.assignedToPersonId}
              onChange={(id) => handleEntityChange('assignedToPersonId', id)}
              placeholder="Select assignee..."
              required
              displayField="fullName"
              subField="primaryEmail"
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex justify-end items-center gap-x-4">
        <button type="button" onClick={() => router.back()} className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">Discard</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center">
            {submitting ? 'Dispatching...' : 'Create Action Item'}
        </button>
      </div>
    </form>
  );
}
