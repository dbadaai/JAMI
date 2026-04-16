import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import RiskForm from '@/components/risks/RiskForm';

export default function NewRiskPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Identify New Risk" 
        description="Formalize potential hazards, threats, and operational vulnerabilities for assessment."
      />
      <div className="mt-8">
         <RiskForm />
      </div>
    </div>
  );
}
