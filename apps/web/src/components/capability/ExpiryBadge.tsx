import React from 'react';

interface Props {
  expiryDateStr: string | null | undefined;
  className?: string;
}

export function ExpiryBadge({ expiryDateStr, className = '' }: Props) {
  if (!expiryDateStr) {
    return <span className={`text-gray-400 text-sm ${className}`}>Lifetime / No Expiry</span>;
  }

  const expiryDate = new Date(expiryDateStr);
  const now = new Date();
  
  // Calculate difference in days
  const diffTime = expiryDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let bgColor = 'bg-green-50 text-green-700 border-green-200';
  let label = `Valid (${diffDays} days left)`;

  if (diffDays < 0) {
    bgColor = 'bg-red-50 text-red-700 border-red-200';
    label = 'Expired';
  } else if (diffDays <= 60) {
    bgColor = 'bg-yellow-50 text-yellow-700 border-yellow-200';
    label = `Expiring Soon (${diffDays}d)`;
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${bgColor} ${className}`} title={`Expires: ${expiryDate.toLocaleDateString()}`}>
      {label}
    </span>
  );
}
