import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { CompetencyList } from '@/components/capability/CompetencyList';
import { FilterBar } from '@/components/capability/FilterBar';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Competency Library - JAMI' };

const COMPETENCY_TYPES = [
  'TECHNICAL', 'BEHAVIORAL', 'LEADERSHIP', 'COMPLIANCE', 
  'FUNCTIONAL', 'DIGITAL', 'SAFETY', 'QUALITY', 'OTHER'
];

async function getCompetencies(searchParams: { [key: string]: string | string[] | undefined }) {
  const params = new URLSearchParams();
  if (searchParams.search) params.set('search', searchParams.search as string);
  if (searchParams.type) params.set('type', searchParams.type as string);
  if (searchParams.status) params.set('status', searchParams.status as string);
  
  try {
    return await jamiFetch<any>(`/api/v1/competencies?${params.toString()}`);
  } catch (err) {
    return { items: [], meta: {} };
  }
}

export default async function CompetenciesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const data = await getCompetencies(searchParams);

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader title="Competency Library">
        <a href="/competencies/new" className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
          Create Competency
        </a>
      </PageHeader>

      <FilterBar 
        searchPlaceholder="Search competencies by title or code..."
        filters={[
          {
            queryKey: 'type',
            placeholder: 'All Types',
            options: COMPETENCY_TYPES.map(t => ({ label: t.replace('_', ' '), value: t }))
          },
          {
            queryKey: 'status',
            placeholder: 'All Statuses',
            options: [
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Inactive', value: 'INACTIVE' },
              { label: 'Archived', value: 'ARCHIVED' }
            ]
          }
        ]}
      />

      <CompetencyList competencies={data.items} />
    </div>
  );
}
