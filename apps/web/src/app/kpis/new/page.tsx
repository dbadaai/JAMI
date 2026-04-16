import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import KpiForm from '@/components/kpis/KpiForm';

export default function NewKpiPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Define KPI" 
        description="Establish data definitions, targeting thresholds, and owners for new metrics."
      />
      <KpiForm />
    </div>
  );
}
