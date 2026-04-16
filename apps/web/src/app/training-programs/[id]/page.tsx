import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { DetailSection, DetailRow } from '@/components/capability/DetailSection';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Program Details - JAMI' };

async function getProgram(id: string) {
  try {
    return await jamiFetch<any>(`/api/v1/training-programs/${id}`);
  } catch (err) {
    throw new Error('Failed to fetch training program');
  }
}

export default async function TrainingProgramDetailPage({ params }: { params: { id: string } }) {
  const prog = await getProgram(params.id);

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      <PageHeader title={`${prog.title} (${prog.code})`}>
        <a href={`/training-programs/${prog.id}/edit`} className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
          Edit
        </a>
      </PageHeader>

      <DetailSection title="Curriculum Details">
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Program Code" value={prog.code} />
          <DetailRow label="Delivery Mode" value={prog.deliveryMode.replace('_', ' ')} />
          <DetailRow label="Category" value={prog.category} />
          <DetailRow label="Description" value={prog.description} />
          <DetailRow label="Target Audience" value={prog.targetAudience} />
          <DetailRow label="Duration" value={prog.durationHours ? `${prog.durationHours} hours` : 'Flexible / Ongoing'} />
          <DetailRow label="Vendor / Provider" value={prog.providerName || 'Internal Organization'} />
        </dl>
      </DetailSection>

      <DetailSection title="Certification & Compliance">
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Mandatory Program" value={prog.mandatoryFlag ? 'Yes' : 'No'} />
          <DetailRow label="Certification Provided" value={prog.certificationProvidedFlag ? 'Yes' : 'No'} />
          <DetailRow label="Validity Period" value={prog.certificateValidityMonths ? `${prog.certificateValidityMonths} months` : 'Lifetime'} />
          <DetailRow label="Status" value={prog.status} />
        </dl>
      </DetailSection>
    </div>
  );
}
