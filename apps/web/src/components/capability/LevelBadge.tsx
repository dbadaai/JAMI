import React from 'react';

type CompetencyLevel = 'AWARENESS' | 'KNOWLEDGE' | 'SKILLED' | 'EXPERT';

interface Props {
  level: CompetencyLevel | null | undefined;
  className?: string;
}

export function LevelBadge({ level, className = '' }: Props) {
  if (!level) {
    return <span className={`text-gray-400 text-sm ${className}`}>Not Set</span>;
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 ${className}`}>
      {level.charAt(0) + level.slice(1).toLowerCase()}
    </span>
  );
}
