'use client';

import React, { useState, useEffect } from 'react';
import { jamiFetch } from '@/lib/api';
import NotificationItem, { NotificationPayload } from './NotificationItem';

export default function NotificationList() {
  const [items, setItems] = useState<NotificationPayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<'ALL' | 'UNREAD'>('ALL');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const qs = filterMode === 'UNREAD' ? '?isRead=false&limit=100' : '?limit=100';
      const res = await jamiFetch<any>(`notifications${qs}`);
      setItems(res.items || []);
    } catch (e) {
      console.warn('Failed to load notifications list', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [filterMode]);

  const handleMarkAllRead = async () => {
    try {
      await jamiFetch('notifications/mark-all-read', { method: 'POST' });
      fetchItems();
    } catch (e) {
      alert('Failed to mark items as read.');
    }
  };

  return (
    <div className="bg-white shadow ring-1 ring-black/5 rounded-lg overflow-hidden">
      
      {/* List Toolbar */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 sm:px-6 flex flex-wrap justify-between items-center gap-4">
         <div className="flex gap-2">
           <button 
             onClick={() => setFilterMode('ALL')}
             className={`px-3 py-1 text-sm rounded ${filterMode === 'ALL' ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-200'}`}
           >
             All Mail
           </button>
           <button 
             onClick={() => setFilterMode('UNREAD')}
             className={`px-3 py-1 text-sm rounded ${filterMode === 'UNREAD' ? 'bg-red-100 text-red-700 font-medium' : 'text-gray-600 hover:bg-gray-200'}`}
           >
             Unread
           </button>
         </div>

         <button 
           onClick={handleMarkAllRead}
           className="text-sm font-medium text-indigo-600 hover:text-indigo-800 focus:outline-none"
         >
           Mark everything as read
         </button>
      </div>

      <div className="divide-y divide-gray-100">
         {loading ? (
           <div className="p-10 text-center text-sm text-gray-500">Retrieving intelligence...</div>
         ) : items.length === 0 ? (
            <div className="p-10 text-center text-gray-500 italic">No items found matching the current view.</div>
         ) : (
           items.map((notif) => (
             <NotificationItem 
               key={notif.id} 
               notification={notif} 
               compact={false}
             />
           ))
         )}
      </div>

    </div>
  );
}
