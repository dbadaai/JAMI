'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

const DELIVERY_MODES = [
  'CLASSROOM', 'ONLINE', 'BLENDED', 'ON_JOB', 
  'WORKSHOP', 'COACHING', 'SELF_STUDY', 'OTHER'
];

export function TrainingProgramForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    
    const payload: any = {
      code: formData.get('code') as string,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as string,
      deliveryMode: formData.get('deliveryMode') as string,
      providerName: formData.get('providerName') as string,
      targetAudience: formData.get('targetAudience') as string,
      mandatoryFlag: formData.get('mandatoryFlag') === 'true',
      certificationProvidedFlag: formData.get('certificationProvidedFlag') === 'true',
    };

    const duration = formData.get('durationHours');
    if (duration) payload.durationHours = parseFloat(duration as string);

    const validity = formData.get('certificateValidityMonths');
    if (validity) payload.certificateValidityMonths = parseInt(validity as string, 10);

    try {
      await jamiFetch<any>('/api/v1/training-programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      router.push('/training-programs');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl bg-white p-6 shadow sm:rounded-lg border border-gray-200">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="code" className="block text-sm font-medium leading-6 text-gray-900">Program Code</label>
          <div className="mt-2">
            <input required type="text" name="code" id="code" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" placeholder="TRN-SEC-01" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="title" className="block text-sm font-medium leading-6 text-gray-900">Program Title</label>
          <div className="mt-2">
            <input required type="text" name="title" id="title" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="deliveryMode" className="block text-sm font-medium leading-6 text-gray-900">Delivery Mode</label>
          <div className="mt-2">
            <select required id="deliveryMode" name="deliveryMode" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
              <option value="">Select delivery mode...</option>
              {DELIVERY_MODES.map(mode => (
                <option key={mode} value={mode}>{mode.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="category" className="block text-sm font-medium leading-6 text-gray-900">Category (Optional)</label>
          <div className="mt-2">
            <input type="text" name="category" id="category" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="providerName" className="block text-sm font-medium leading-6 text-gray-900">Provider / Vendor (Optional)</label>
          <div className="mt-2">
            <input type="text" name="providerName" id="providerName" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="durationHours" className="block text-sm font-medium leading-6 text-gray-900">Duration (Hours)</label>
          <div className="mt-2">
            <input type="number" step="0.5" min="0" name="durationHours" id="durationHours" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="mandatoryFlag" className="block text-sm font-medium leading-6 text-gray-900">Mandatory / Required</label>
          <div className="mt-2">
            <select id="mandatoryFlag" name="mandatoryFlag" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
              <option value="false">No (Optional)</option>
              <option value="true">Yes (Mandatory)</option>
            </select>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="targetAudience" className="block text-sm font-medium leading-6 text-gray-900">Target Audience (Optional)</label>
          <div className="mt-2">
            <input type="text" name="targetAudience" id="targetAudience" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" placeholder="e.g. All Staff, Management" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 border-t border-gray-200 pt-4 mt-2">
          <label htmlFor="certificationProvidedFlag" className="block text-sm font-medium leading-6 text-gray-900">Issues Certificate?</label>
          <div className="mt-2">
            <select id="certificationProvidedFlag" name="certificationProvidedFlag" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 border-t border-gray-200 pt-4 mt-2">
          <label htmlFor="certificateValidityMonths" className="block text-sm font-medium leading-6 text-gray-900">Validity (Months)</label>
          <div className="mt-2">
            <input type="number" min="0" name="certificateValidityMonths" id="certificateValidityMonths" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" placeholder="e.g. 12, 24" />
          </div>
        </div>

        <div className="col-span-2">
          <label htmlFor="description" className="block text-sm font-medium leading-6 text-gray-900">Description</label>
          <div className="mt-2">
            <textarea id="description" name="description" rows={3} className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : 'Save Training Program'}
        </button>
      </div>
    </form>
  );
}
