
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import { Square3Stack3DIcon } from '@heroicons/react/24/outline';

export default function ReportsPage() {
  return (
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10'>
      <PageHeader 
        title='Reports' 
        description='Overview and management of reports related data.' 
      />
      <EmptyState 
        title='No reports found' 
        description='Get started by creating your first reports.' 
        icon={Square3Stack3DIcon}
        actionLabel='Create Reports'
      />
    </div>
  );


}
