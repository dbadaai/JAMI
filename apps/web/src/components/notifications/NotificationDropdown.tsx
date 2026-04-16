'use client';

import React, { useState, useEffect, useRef } from 'react';
import { jamiFetch } from '@/lib/api';
import NotificationItem, { NotificationPayload } from './NotificationItem';
import Link from 'next/link';

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NotificationPayload[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchState = async () => {
    try {
      setLoading(true);
      // Fetch latest 5 notifications and unread count concurrently
      const [listRes, countRes] = await Promise.all([
        jamiFetch<any>('notifications?limit=5'),
        jamiFetch<any>('notifications/unread-count')
      ]);
      setItems(listRes.items || []);
      setUnreadCount(countRes.count || 0);
    } catch (e) {
      console.warn('Failed to fetch notifications dropdown state', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    
    // Setup click-outside listener
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    if (!isOpen) { fetchState(); } // Refresh when opened
    setIsOpen(!isOpen);
  };

  const handleReadAction = () => {
    setIsOpen(false);
    fetchState(); // sync active background unread count passively
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={toggleDropdown}
        className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none"
      >
        <span className="sr-only">View notifications</span>
        {/* Simple Bell Icon */}
        <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>

        {/* Dynamic Badge */}
        {unreadCount > 0 && (
          <div className="absolute top-1 right-2 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white"></div>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden flex flex-col max-h-96">
          <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
            {unreadCount > 0 && <span className="text-xs bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full">{unreadCount} new</span>}
          </div>
          
          <div className="overflow-y-auto flex-1 h-full min-h-[100px]">
            {loading && items.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
            ) : items.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500 italic">You're all caught up!</div>
            ) : (
              items.map((notif) => (
                <NotificationItem 
                  key={notif.id} 
                  notification={notif} 
                  compact={true} 
                  onReadAction={handleReadAction}
                />
              ))
            )}
          </div>

          <div className="border-t border-gray-100 bg-gray-50">
            <Link 
              href="/notifications" 
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 text-center text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:bg-gray-100 transition-colors"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
