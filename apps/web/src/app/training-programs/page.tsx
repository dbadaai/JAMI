import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { TrainingProgramList } from '@/components/capability/TrainingProgramList';
import { FilterBar } from '@/components/capability/FilterBar';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Training Library - JAMI' };

const DELIVERY_MODES = [
  'CLASSROOM', 'ONLINE', 'BLENDED', 'ON_JOB', 
  'WORKSHOP', 'COACHING', 'SELF_STUDY', 'OTHER'
];

async function getPrograms(searchParams: { [key: string]: string | string[] | undefined }) {
  const params = new URLSearchParams();
  if (searchParams.search) params.set('search', searchParams.search as string);
  if (searchParams.deliveryMode) params.set('deliveryMode', searchParams.deliveryMode as string);
  if (searchParams.status) params.set('status', searchParams.status as string);
  
  try {
    return await jamiFetch<any>(`/api/v1/training-programs?${params.toString()}`);
  } catch (err) {
    return { items: [], meta: {} };
  }
}

export default async function TrainingProgramsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const data = await getPrograms(searchParams);

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader title="Training Library">
        <a href="/training-programs/new" className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
          Create Program
        </a>
      </PageHeader>

      <FilterBar 
        searchPlaceholder="Search programs by title or code..."
        filters={[
          {
            queryKey: 'deliveryMode',
            placeholder: 'All Delivery Modes',
            options: DELIVERY_MODES.map(t => ({ label: t.replace('_', ' '), value: t }))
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

      <TrainingProgramList programs={data.items} />
    </div>
  );
}
