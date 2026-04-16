import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import FeedbackForm from '@/components/feedback/FeedbackForm';

export default function NewFeedbackPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Submit Feedback" 
        description="Share observations, improvements, ideas or complaints to help improve the enterprise ecosystem."
      />
      <FeedbackForm />
    </div>
  );
}
