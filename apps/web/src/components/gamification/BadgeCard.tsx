import React from 'react';
import { TrophyIcon, StarIcon, FireIcon, AcademicCapIcon } from '@heroicons/react/24/solid';

interface BadgeCardProps {
  badge: {
    id: string;
    code: string;
    title: string;
    description: string;
    badgeType: string;
  };
  awardedAt?: string;
  isUnlocked?: boolean;
}

const getBadgeIcon = (type: string) => {
  switch (type) {
    case 'ACHIEVEMENT': return TrophyIcon;
    case 'MILESTONE': return FireIcon;
    case 'PERFORMANCE': return StarIcon;
    case 'ENGAGEMENT': return AcademicCapIcon;
    default: return TrophyIcon;
  }
};

const getBadgeColor = (type: string, isUnlocked: boolean) => {
  if (!isUnlocked) return 'text-gray-300 bg-gray-50 grayscale';
  switch (type) {
    case 'ACHIEVEMENT': return 'text-yellow-600 bg-yellow-50';
    case 'MILESTONE': return 'text-orange-600 bg-orange-50';
    case 'PERFORMANCE': return 'text-purple-600 bg-purple-50';
    case 'ENGAGEMENT': return 'text-blue-600 bg-blue-50';
    default: return 'text-indigo-600 bg-indigo-50';
  }
};

export const BadgeCard: React.FC<BadgeCardProps> = ({ 
  badge, 
  awardedAt, 
  isUnlocked = true 
}) => {
  const Icon = getBadgeIcon(badge.badgeType);
  const colorClass = getBadgeColor(badge.badgeType, isUnlocked);

  return (
    <div className={`relative flex flex-col items-center p-4 rounded-xl border ${isUnlocked ? 'border-indigo-100' : 'border-gray-200'}`}>
      <div className={`p-3 rounded-full mb-3 ${colorClass}`}>
        <Icon className="h-8 w-8" />
      </div>
      <h3 className={`text-sm font-bold text-center ${isUnlocked ? 'text-gray-900' : 'text-gray-400'}`}>
        {badge.title}
      </h3>
      <p className="mt-1 text-xs text-center text-gray-500 line-clamp-2">
        {badge.description}
      </p>
      {awardedAt && (
        <span className="mt-2 text-[10px] uppercase tracking-wider text-indigo-500 font-semibold">
          Awarded {new Date(awardedAt).toLocaleDateString()}
        </span>
      )}
      {!isUnlocked && (
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center rounded-xl pointer-events-none">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
      )}
    </div>
  );
};
