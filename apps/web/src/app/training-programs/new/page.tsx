import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { TrainingProgramForm } from '@/components/capability/TrainingProgramForm';

export const metadata = { title: 'New Training Program - JAMI' };

export default function NewTrainingProgramPage() {
  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <PageHeader title="Define New Training Program" />
      <TrainingProgramForm />
    </div>
  );
}
