'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { 
  BuildingOfficeIcon, 
  UsersIcon, 
  PuzzlePieceIcon,
  ArrowRightIcon,
  BeakerIcon,
  ShieldCheckIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({
    companies: 0,
    departments: 0,
    people: 0,
  });

  useEffect(() => {
    // Fetch summary stats in real implementation
    // For MVP we will mock a "fetching" state or just default to 0
  }, []);

  const cards = [
    { name: 'Total Companies', value: stats.companies, icon: BuildingOfficeIcon, href: '/admin/organization/companies', color: 'bg-blue-500' },
    { name: 'Departments', value: stats.departments, icon: PuzzlePieceIcon, href: '/admin/organization/departments', color: 'bg-indigo-500' },
    { name: 'People (Employees)', value: stats.people, icon: UsersIcon, href: '/admin/organization/employees', color: 'bg-green-500' },
    { name: 'Access & Security', icon: ShieldCheckIcon, href: '/admin/security/users', color: 'bg-rose-500', isNew: true },
    { name: 'Advanced Data Inspector', icon: PuzzlePieceIcon, href: '/admin/system-models', color: 'bg-amber-500', isNew: true },
  ];

  return (
    <div className='p-8'>
      <PageHeader 
        title='Admin Console' 
        description='Manage your organization and configure the ecosystem.' 
      />

      <div className='mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
        {cards.map((item) => (
          <div key={item.name} className='relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden border border-gray-100'>
            <dt>
              <div className={`absolute rounded-md p-3 ${item.color}`}>
                <item.icon className='h-6 w-6 text-white' aria-hidden='true' />
              </div>
              <p className='ml-16 text-sm font-medium text-gray-500 truncate'>{item.name}</p>
            </dt>
            <dd className='ml-16 pb-6 flex items-baseline sm:pb-7'>
              <p className='text-2xl font-semibold text-gray-900'>{item.value}</p>
              <div className='absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6'>
                <div className='text-sm'>
                  <Link href={item.href} className='font-medium text-indigo-600 hover:text-indigo-500 flex items-center'>
                    Manage<ArrowRightIcon className='ml-1 h-3 w-3' />
                  </Link>
                </div>
              </div>
            </dd>
          </div>
        ))}
      </div>

      <div className='mt-12'>
        <h3 className='text-lg font-medium text-gray-900'>Quick Actions</h3>
        <div className='mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <Link href='/admin/demo-tools' className='flex items-center p-4 bg-white border border-gray-200 rounded-lg hover:border-indigo-400 transition-colors shadow-sm'>
            <div className='bg-indigo-100 rounded-full p-3 mr-4'>
              <BeakerIcon className='h-6 w-6 text-indigo-600' />
            </div>
            <div>
              <p className='text-sm font-bold text-gray-900'>Setup Organization Data</p>
              <p className='text-xs text-gray-500'>Initialize your environment with standard business records.</p>
            </div>
          </Link>
          
          <Link href='/admin/organization/employees' className='flex items-center p-4 bg-white border border-gray-200 rounded-lg hover:border-indigo-400 transition-colors shadow-sm'>
            <div className='bg-green-100 rounded-full p-3 mr-4'>
              <UsersIcon className='h-6 w-6 text-green-600' />
            </div>
            <div>
              <p className='text-sm font-bold text-gray-900'>Add New Employee</p>
              <p className='text-xs text-gray-500'>Manually add a person to the directory.</p>
            </div>
          </Link>
        </div>
      </div>
      
      <div className='mt-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white relative overflow-hidden'>
        <div className='absolute top-0 right-0 p-10 opacity-5'>
          <Cog6ToothIcon className='h-40 w-40' />
        </div>
        <div className='relative z-10'>
          <h3 className='text-white font-black text-lg'>Organization Control Center</h3>
          <p className='text-slate-400 text-sm mt-2 leading-relaxed max-w-2xl'>
            All changes made through this console are scoped exclusively to your organization account. Data management, role assignments, and configuration updates apply only to users within your business context.
          </p>
        </div>
      </div>
    </div>
  );
}
