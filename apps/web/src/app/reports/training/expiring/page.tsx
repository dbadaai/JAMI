import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { ExpiryBadge } from '@/components/capability/ExpiryBadge';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Expiring Certificates - JAMI' };

async function getExpiring(searchParams: { [key: string]: string | string[] | undefined }) {
  const days = searchParams.days ? parseInt(searchParams.days as string, 10) : 90;
  try {
    return await jamiFetch<any[]>(`/api/v1/training-enrollments/reports/expiring?days=${days}`);
  } catch (err) {
    return [];
  }
}

export default async function ExpiringCertificatesReportPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const expiringList = await getExpiring(searchParams);
  const currentDays = searchParams.days || '90';

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader title="Compliance: Expiring Certificates" />

      <div className="bg-white p-4 shadow-sm rounded-lg border border-gray-200 flex items-center justify-between">
        <p className="text-sm text-gray-700">
          Showing certificates expiring within the next <strong>{currentDays}</strong> days.
        </p>
        <div className="flex gap-2 text-sm">
          <a href="?days=30" className={`px-3 py-1 rounded-full border ${currentDays === '30' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>30 Days</a>
          <a href="?days=90" className={`px-3 py-1 rounded-full border ${currentDays === '90' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>90 Days</a>
          <a href="?days=180" className={`px-3 py-1 rounded-full border ${currentDays === '180' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>180 Days</a>
        </div>
      </div>

      {(!expiringList || expiringList.length === 0) ? (
        <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
          <svg className="mx-auto h-12 w-12 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Fully Compliant</h3>
          <p className="mt-1 text-sm text-gray-500">No organizational certificates are expiring within the selected window.</p>
        </div>
      ) : (
        <div className="overflow-hidden bg-white shadow sm:rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Person</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Program</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Certificate Ref</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {expiringList.map((enr: any) => (
                <tr key={enr.id}>
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                    {enr.person?.firstName} {enr.person?.lastName}
                    <div className="text-xs text-gray-500 font-normal">{enr.person?.primaryEmail}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {enr.trainingProgram?.title}
                    <div className="text-xs text-gray-500 font-normal">{enr.trainingProgram?.code}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {enr.certificateReference || 'N/A'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <ExpiryBadge expiryDateStr={enr.certificateExpiryDate} />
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
