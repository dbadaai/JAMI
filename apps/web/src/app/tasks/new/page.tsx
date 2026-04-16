import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import TaskForm from '@/components/tasks/TaskForm';

export default function NewTaskPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Create Task" 
        description="Allocate work, outline descriptions, and set required deadlines."
      />
      <TaskForm />
    </div>
  );
}
