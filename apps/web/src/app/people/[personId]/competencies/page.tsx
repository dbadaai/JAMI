import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { ProfileCompetencyList } from '@/components/capability/ProfileCompetencyList';
import { jamiFetch } from '@/lib/api';

export const metadata = { title: 'Person Competency Profile - JAMI' };

async function getPersonProfile(personId: string) {
  try {
    return await jamiFetch<any[]>(`/api/v1/competencies/person/${personId}`);
  } catch (err) {
    return [];
  }
}

export default async function PersonCompetencyPage({ params }: { params: { personId: string } }) {
  const profile = await getPersonProfile(params.personId);

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader 
        title="Capability Profile" 
      />

      <div className="bg-indigo-50 border border-indigo-200 rounded-md p-4 mb-4 flex items-start">
        <div className="flex-1">
          <p className="text-sm text-indigo-800 font-medium tracking-wide">
            ✧ AI Assessment Integrations Active
          </p>
          <p className="text-xs text-indigo-600 mt-1">
            When completing gap assessments, the backend AI helper evaluates disparities between Required and Assessed skill levels. While these recommendations process dynamically, please review your internal console logs for HR pipeline advice. (Recommendations are logged safely to preserve schema integrity until Phase 2 field migration occurs).
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
        <div className="flex">
          <div className="ml-3">
            <p className="text-sm text-blue-700">
              Viewing MVP mock user capabilities. Active Dev Person: {params.personId.split('-')[0]}...
            </p>
          </div>
        </div>
      </div>

      <ProfileCompetencyList personId={params.personId} requirements={profile} />
    </div>
  );
}
