import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import ObjectiveForm from '@/components/objectives/ObjectiveForm';

export default function NewObjectivePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Define Objective" 
        description="Establish actionable goals mapping to the overarching enterprise strategy."
      />
      <ObjectiveForm />
    </div>
  );
}
