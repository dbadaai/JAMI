'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

export default function FeedbackForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    feedbackType: 'SUGGESTION',
    severity: 'MEDIUM',
    sourceChannel: 'WEB',
    submittedByName: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const result = await jamiFetch<any>('feedback', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      router.push(`/feedback/${result.id}`);
    } catch (err: any) {
      alert(`Error submitting feedback: ${err.message}`);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 shadow ring-1 ring-black/5 rounded-lg max-w-2xl">
      <div>
        <label htmlFor="title" className="block text-sm font-medium leading-6 text-gray-900">Summary / Title *</label>
        <div className="mt-2">
          <input required type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium leading-6 text-gray-900">Details</label>
        <div className="mt-2">
          <textarea name="description" id="description" rows={4} value={formData.description} onChange={handleChange} className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"></textarea>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
        <div className="sm:col-span-1">
          <label htmlFor="feedbackType" className="block text-sm font-medium leading-6 text-gray-900">Feedback Type</label>
          <div className="mt-2">
            <select name="feedbackType" id="feedbackType" value={formData.feedbackType} onChange={handleChange} className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
              <option value="SUGGESTION">Suggestion</option>
              <option value="COMPLAINT">Complaint</option>
              <option value="OBSERVATION">Observation</option>
              <option value="NON_CONFORMANCE">Non Conformance</option>
              <option value="OPPORTUNITY">Opportunity</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-1">
          <label htmlFor="severity" className="block text-sm font-medium leading-6 text-gray-900">Severity</label>
          <div className="mt-2">
            <select name="severity" id="severity" value={formData.severity} onChange={handleChange} className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-1">
          <label htmlFor="submittedByName" className="block text-sm font-medium leading-6 text-gray-900">Your Name (Optional)</label>
          <div className="mt-2">
            <input type="text" name="submittedByName" id="submittedByName" value={formData.submittedByName} onChange={handleChange} placeholder="e.g. John Doe" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200 flex justify-end gap-x-4">
        <button type="button" onClick={() => router.back()} className="text-sm font-semibold leading-6 text-gray-900 hover:text-gray-700">Cancel</button>
        <button type="submit" disabled={submitting} className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50">
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </div>
    </form>
  );
}
