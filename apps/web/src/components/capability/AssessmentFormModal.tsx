'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

const COMPETENCY_LEVELS = ['AWARENESS', 'KNOWLEDGE', 'SKILLED', 'EXPERT'];
const EVIDENCE_TYPES = ['OBSERVATION', 'TEST', 'INTERVIEW', 'CERTIFICATE', 'PRACTICAL_DEMONSTRATION', 'DOCUMENT_REVIEW', 'MANAGER_REVIEW', 'OTHER'];

interface Props {
  personId: string;
  competencyId: string;
  onSuccess?: () => void;
  onCancel: () => void;
}

export function AssessmentFormModal({ personId, competencyId, onSuccess, onCancel }: Props) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      personId,
      competencyId,
      assessedLevel: formData.get('assessedLevel') as string,
      evidenceType: formData.get('evidenceType') as string || undefined,
      assessmentNote: formData.get('assessmentNote') as string || undefined,
    };

    try {
      await jamiFetch<any>('/api/v1/competencies/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      router.refresh();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Record Assessment</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="text-sm text-red-700">{error}</div>
              </div>
            )}

            <div>
              <label htmlFor="assessedLevel" className="block text-sm font-medium leading-6 text-gray-900">Assessed Level</label>
              <select required id="assessedLevel" name="assessedLevel" className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
                <option value="">Select observed level...</option>
                {COMPETENCY_LEVELS.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="evidenceType" className="block text-sm font-medium leading-6 text-gray-900">Evidence Modality (Optional)</label>
              <select id="evidenceType" name="evidenceType" className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6">
                <option value="">Select evidence type...</option>
                {EVIDENCE_TYPES.map(type => (
                  <option key={type} value={type}>{type.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assessmentNote" className="block text-sm font-medium leading-6 text-gray-900">Notes (Optional)</label>
              <textarea id="assessmentNote" name="assessmentNote" rows={3} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" placeholder="Justification or evidence details..." />
            </div>

            <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:col-start-2 disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Submit Evaluation'}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
