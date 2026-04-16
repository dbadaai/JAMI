
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import { Square3Stack3DIcon } from '@heroicons/react/24/outline';

export default function CompetencyPage() {
  return (
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10'>
      <PageHeader 
        title='Competency' 
        description='Overview and management of competency related data.' 
      />
      <EmptyState 
        title='No competency found' 
        description='Get started by creating your first competency.' 
        icon={Square3Stack3DIcon}
        actionLabel='Create Competency'
      />
    </div>
  );


}
