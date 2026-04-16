import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { ExpiryBadge } from '@/components/capability/ExpiryBadge';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Person Training History - JAMI' };

async function getEnrollments(personId: string) {
  try {
    return await jamiFetch<any[]>(`/api/v1/training-enrollments/person/${personId}`);
  } catch (err) {
    return [];
  }
}

export default async function PersonTrainingPage({ params }: { params: { personId: string } }) {
  const enrollments = await getEnrollments(params.personId);

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader title="Training & Certification History" />

      <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
        <div className="flex">
          <div className="ml-3">
            <p className="text-sm text-blue-700">
              Viewing MVP mock user training. Active Dev Person: {params.personId.split('-')[0]}...
            </p>
          </div>
        </div>
      </div>

      {(!enrollments || enrollments.length === 0) ? (
        <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-900">No training history</h3>
          <p className="mt-1 text-sm text-gray-500">This user is not enrolled in any training programs.</p>
        </div>
      ) : (
        <div className="overflow-hidden bg-white shadow sm:rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Program</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Enrollment Date</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Score</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Certification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {enrollments.map((enr: any) => (
                <tr key={enr.id}>
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                    {enr.trainingProgram?.title || 'Unknown Program'}
                    <div className="text-xs text-gray-500 font-normal">{enr.trainingProgram?.code}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {new Date(enr.enrollmentDate).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${enr.completionStatus === 'COMPLETED' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                      {enr.completionStatus.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {enr.score !== null ? `${enr.score}%` : '-'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {enr.certificateExpiryDate ? (
                      <ExpiryBadge expiryDateStr={enr.certificateExpiryDate} />
                    ) : (
                      <span className="text-gray-400 italic">No cert</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
