import React from 'react';

interface DashboardSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export default function DashboardSection({ title, description, children }: DashboardSectionProps) {
  return (
    <div className="mt-10 mb-6">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h2 className="text-xl font-bold leading-6 text-gray-900">{title}</h2>
        {description && <p className="mt-2 text-sm text-gray-500">{description}</p>}
      </div>
      <div>
        {children}
      </div>
    </div>
  );
}
