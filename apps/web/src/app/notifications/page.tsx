import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import NotificationList from '@/components/notifications/NotificationList';

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Intelligence Center" 
        description="Global cross-module operational alerts, threshold breaches, and routing events."
      />
      <NotificationList />
    </div>
  );
}
