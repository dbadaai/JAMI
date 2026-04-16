'use client';

import { useState, useEffect } from 'react';
import { jamiFetch } from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import { 
  KeyIcon,
  ShieldCheckIcon,
  ExclamationCircleIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';

interface Role {
  id: string;
  name: string;
  roleType: string;
  description: string;
}

export default function RolesAdminPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const data = await jamiFetch<Role[]>('/roles');
      setRoles(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-8'>
      <PageHeader 
        title='Role Definitions' 
        description='Define and view authorization patterns available for this tenant.' 
      />

      <div className='mt-8 flex flex-col'>
        <div className='flex justify-between items-center mb-6'>
            <h3 className='text-sm font-bold text-slate-500 uppercase tracking-wider'>Available Roles</h3>
        </div>

        {error && (
            <div className='mb-6 p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-center text-rose-700 text-sm'>
                <ExclamationCircleIcon className='h-5 w-5 mr-3 flex-shrink-0' />
                {error}
            </div>
        )}

        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-40 bg-white border border-slate-200 rounded-2xl animate-pulse"></div>
                ))
            ) : roles.length === 0 ? (
                <div className='col-span-full py-12 text-center text-sm text-slate-500'>
                    No roles defined for this tenant.
                </div>
            ) : (
                roles.map((role) => (
                    <div key={role.id} className='bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group'>
                        <div className='absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
                            <KeyIcon className='h-12 w-12 text-slate-400' />
                        </div>
                        <div className='flex items-center mb-4'>
                            <div className='h-10 w-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mr-4'>
                                <CheckBadgeIcon className='h-6 w-6' />
                            </div>
                            <div>
                                <h4 className='font-bold text-slate-900'>{role.name}</h4>
                                <span className='text-[10px] font-bold text-indigo-500 uppercase tracking-widest'>{role.roleType}</span>
                            </div>
                        </div>
                        <p className='text-xs text-slate-500 leading-relaxed min-h-[3rem]'>
                            {role.description || 'No description provided for this role.'}
                        </p>
                        <div className='mt-6 pt-4 border-t border-slate-50 flex justify-between items-center'>
                            <span className='text-[10px] text-slate-400 font-mono'>{role.id.substring(0, 8)}...</span>
                            <span className='inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10'>
                                Active
                            </span>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      <div className='mt-12 p-8 bg-slate-900 rounded-3xl text-white relative overflow-hidden'>
          <div className='absolute top-0 right-0 p-12 opacity-10'>
              <ShieldCheckIcon className='h-32 w-32' />
          </div>
          <div className='relative z-10 max-w-2xl'>
              <h4 className='text-lg font-bold'>Advanced Role Management</h4>
              <p className='text-slate-400 text-sm mt-2 leading-relaxed'>
                  Role-Based Access Control (RBAC) in JAMI is strictly enforced at the API level. For the Phase 1 MVP, roles are managed through the User Management screen by linking users to these predefined role templates. Custom role creation and granular permission editing are restricted to system-level administrators.
              </p>
          </div>
      </div>
    </div>
  );
}
