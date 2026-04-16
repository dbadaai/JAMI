import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { BadgeCard } from '@/components/gamification/BadgeCard';
import { jamiFetch } from '@/lib/api';
import { TrophyIcon } from '@heroicons/react/24/outline';

export default async function BadgesPage() {
  let myBadges: any[] = [];
  
  // Note: We don't have a "GET /badges" endpoint that returns ALL badges yet, 
  // only /badges/me for earned ones.
  // For MVP, we will only show earned badges.
  // In a future version, we would fetch all definitions and show locked vs unlocked.

  try {
    myBadges = await jamiFetch<any[]>('/gamification/badges/me');
  } catch (error) {
    console.error('Error fetching badges:', error);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader 
        title="Achievements & Badges" 
        description="Celebrate your milestones and performance certifications." 
      />

      <div className="mt-8">
        <div className="flex items-center mb-6">
          <TrophyIcon className="h-6 w-6 text-yellow-500 mr-2" />
          <h2 className="text-xl font-bold text-gray-900">Earned Achievements</h2>
          <span className="ml-3 inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
            {myBadges.length} Total
          </span>
        </div>

        {myBadges.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {myBadges.map((record) => (
              <BadgeCard 
                key={record.id} 
                badge={record.badge} 
                awardedAt={record.awardedAt} 
                isUnlocked={true}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
             <TrophyIcon className="mx-auto h-12 w-12 text-gray-300" />
             <h3 className="mt-2 text-sm font-semibold text-gray-900">No badges yet</h3>
             <p className="mt-1 text-sm text-gray-500">Locked achievements will appear here as you contribute to the platform.</p>
          </div>
        )}
      </div>

      {/* Discovery Gap documentation */}
      <div className="mt-16 bg-gray-50 rounded-xl p-8 border border-gray-200">
         <h2 className="text-lg font-bold text-gray-900 mb-2">Discovery Gallery</h2>
         <p className="text-sm text-gray-600 mb-4">
           The full catalog of available achievements is currently being mapped. 
           Locked badges aren't rendered in this view to ensure data accuracy until the catalog service is finalized.
         </p>
         <div className="inline-flex items-center text-xs font-semibold text-indigo-500 uppercase tracking-wider">
           MVP Scope Update • Platform Roadmap 2026
         </div>
      </div>
    </div>
  );
}
