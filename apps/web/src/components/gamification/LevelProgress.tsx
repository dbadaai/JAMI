import React from 'react';
import ProgressBar from '../shared/ProgressBar';

interface LevelProgressProps {
  level: number;
  currentPoints: number;
  pointsPerLevel: number;
}

export const LevelProgress: React.FC<LevelProgressProps> = ({ 
  level, 
  currentPoints, 
  pointsPerLevel = 100 
}) => {
  const pointsInCurrentLevel = currentPoints % pointsPerLevel;
  const progress = (pointsInCurrentLevel / pointsPerLevel) * 100;

  return (
    <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
      <div className="flex items-center justify-between mb-2">
        <dt className="truncate text-sm font-medium text-gray-500">Current Level</dt>
        <span className="text-sm font-bold text-indigo-600">Level {level}</span>
      </div>
      <dd className="mt-1">
        <ProgressBar progress={progress} />
        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>{pointsInCurrentLevel} XP</span>
          <span>Next Level: {pointsPerLevel - pointsInCurrentLevel} XP remaining</span>
        </div>
      </dd>
    </div>
  );
};
