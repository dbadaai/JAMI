import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import DetailSection, { DetailItem, DetailItemFullWidth } from '@/components/shared/DetailSection';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import CommentsPanel from '@/components/shared/CommentsPanel';
import AttachmentsPanel from '@/components/shared/AttachmentsPanel';
import TaskActionBar from '@/components/tasks/TaskActionBar';
import { jamiFetch } from '@/lib/api';

export default async function TaskDetailPage({ params }: { params: { id: string } }) {
  let task: any = null;

  try {
    task = await jamiFetch<any>(`tasks/${params.id}`);
  } catch (err) {
    return <div className="p-10 text-red-500">Failed to load task. It may not exist.</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title={`${task.title}`}
        description="Detailed view and execution management for this action item."
        backHref="/tasks"
        backLabel="Back to Task List"
      >
        <StatusBadge status={task.status} />
        <span className="ml-2">
          <PriorityBadge priority={task.priority} />
        </span>
      </PageHeader>

      <TaskActionBar 
        taskId={task.id} 
        currentStatus={task.status} 
        currentProgress={task.completionPercent} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <DetailSection title="Task details">
            <DetailItemFullWidth label="Description" value={task.description || 'No description provided.'} />
            <DetailItem label="Task Type" value={task.taskType} />
            <DetailItem label="Progress" value={`${task.completionPercent}%`} />
            <DetailItem label="Due Date" value={task.dueDate ? new Date(task.dueDate).toLocaleString() : 'None'} />
            <DetailItem label="Approval Required" value={task.approvalRequired ? 'Yes' : 'No'} />
            <DetailItem label="Source Module" value={task.sourceModule} />
            <DetailItem label="Source Record" value={task.sourceRecordId ? <span className="font-mono text-xs">{task.sourceRecordId}</span> : 'None'} />
          </DetailSection>

          <CommentsPanel moduleCode="TASK" recordId={task.id} />
        </div>

        <div className="lg:col-span-1 space-y-8">
          <DetailSection title="Assignment">
            <DetailItem label="Assignee" value={task.assignedToPersonId} />
            <DetailItem label="Owner" value={task.assignedByPersonId || 'System Auto-Generated'} />
            <DetailItem label="Created At" value={new Date(task.createdAt).toLocaleDateString()} />
          </DetailSection>

          <AttachmentsPanel moduleCode="TASK" recordId={task.id} />
        </div>
      </div>
    </div>
  );
}
