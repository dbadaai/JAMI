'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

export interface NotificationPayload {
  id: string;
  title: string;
  message: string;
  moduleCode: string;
  recordId: string | null;
  priority: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationItemProps {
  notification: NotificationPayload;
  onReadAction?: () => void;
  compact?: boolean; // True for dropdown display
}

export default function NotificationItem({ notification, onReadAction, compact = false }: NotificationItemProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const formatRelTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const ms = new Date().getTime() - d.getTime();
    const hours = Math.floor(ms / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const handleActionClick = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // 1. Mark as read
      if (!notification.isRead) {
        await jamiFetch(`notifications/${notification.id}/read`, { method: 'PATCH' });
        if (onReadAction) onReadAction();
      }

      // 2. Navigate
      if (notification.moduleCode && notification.recordId) {
        switch (notification.moduleCode) {
          case 'TASK': router.push(`/tasks/${notification.recordId}`); break;
          case 'FEEDBACK': router.push(`/feedback/${notification.recordId}`); break;
          case 'KPI': router.push(`/kpis/${notification.recordId}`); break;
          case 'OBJECTIVE': router.push(`/objectives/${notification.recordId}`); break;
          default: router.push('/notifications');
        }
      } else {
        router.push('/notifications');
      }
    } catch (err) {
      console.warn('Navigation failed', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className={`relative group cursor-pointer border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors ${compact ? 'p-3' : 'p-4'} text-left w-full`}
      onClick={handleActionClick}
    >
      <div className="flex items-start gap-x-3">
        {/* Read dot indicator */}
        <div className="mt-1 flex-shrink-0">
          <div className={`h-2 w-2 rounded-full ${notification.isRead ? 'bg-transparent' : 'bg-red-500'}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-baseline gap-x-2">
            <p className={`text-sm ${notification.isRead ? 'font-medium text-gray-700' : 'font-bold text-gray-900'} truncate`}>
              {notification.title}
            </p>
            <p className="text-xs text-gray-400 whitespace-nowrap">
              {formatRelTime(notification.createdAt)}
            </p>
          </div>
          <p className={`mt-1 text-sm text-gray-500 ${compact ? 'line-clamp-2' : ''}`}>
            {notification.message}
          </p>
          
          {/* Module tag in full list */}
          {!compact && (
            <div className="mt-2 text-xs font-mono text-indigo-500 uppercase">
              {notification.moduleCode}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
