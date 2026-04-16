import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { DetailSection, DetailRow } from '@/components/capability/DetailSection';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Competency Details - JAMI' };

async function getCompetency(id: string) {
  try {
    return await jamiFetch<any>(`/api/v1/competencies/${id}`);
  } catch (err) {
    throw new Error('Failed to fetch competency');
  }
}

export default async function CompetencyDetailPage({ params }: { params: { id: string } }) {
  const comp = await getCompetency(params.id);

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      <PageHeader title={`${comp.title} (${comp.code})`}>
        <a href={`/competencies/${comp.id}/edit`} className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
          Edit
        </a>
      </PageHeader>

      <DetailSection title="Core Registry Details">
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Competency Code" value={comp.code} />
          <DetailRow label="Type" value={comp.competencyType.replace('_', ' ')} />
          <DetailRow label="Category / Subcategory" value={`${comp.category || 'N/A'}${comp.subcategory ? ` / ${comp.subcategory}` : ''}`} />
          <DetailRow label="Description" value={comp.description} />
          <DetailRow label="Default Evidence Type" value={comp.requiredEvidenceType?.replace('_', ' ')} />
          <DetailRow label="Status" value={comp.status} />
        </dl>
      </DetailSection>

    </div>
  );
}
