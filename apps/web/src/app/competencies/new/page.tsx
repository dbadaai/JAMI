import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { CompetencyForm } from '@/components/capability/CompetencyForm';

export const metadata = { title: 'New Competency - JAMI' };

export default function NewCompetencyPage() {
  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader title="Define New Competency" />
      <CompetencyForm />
    </div>
  );
}
