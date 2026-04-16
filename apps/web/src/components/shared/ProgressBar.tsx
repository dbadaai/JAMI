import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  colorClass?: string;
  className?: string;
}

export default function ProgressBar({ progress, colorClass = 'bg-indigo-600', className = '' }: ProgressBarProps) {
  const safeProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-gray-700">{safeProgress}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden ring-1 ring-inset ring-gray-900/5">
        <div 
          className={`h-2.5 rounded-full ${colorClass} transition-all duration-500 ease-in-out`} 
          style={{ width: `${safeProgress}%` }}
        ></div>
      </div>
    </div>
  );
}
