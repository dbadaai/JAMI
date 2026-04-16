'use client';

import { useState, useEffect } from 'react';
import { jamiFetch } from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import Link from 'next/link';
import { 
  CubeIcon, 
  ChevronRightIcon, 
  MagnifyingGlassIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

export default function SystemModelsLandingPage() {
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWhitelist();
  }, []);

  const fetchWhitelist = async () => {
    try {
      const data = await jamiFetch<string[]>('/system-models/whitelist');
      setWhitelist(data);
    } catch (err) {
      console.error('Failed to fetch whitelist', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredModels = whitelist.filter(m => 
    m.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className='p-8'>
      <PageHeader 
        title='Data Inspector' 
        description='Explore and manage the underlying record library for your organization.' 
      />

      <div className='mt-8 max-w-xl'>
        <div className='relative'>
            <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
                <MagnifyingGlassIcon className='h-5 w-5 text-slate-400' aria-hidden='true' />
            </div>
            <input
                type='text'
                className='block w-full pl-11 pr-3 py-3.5 border border-slate-200 rounded-2xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-sm transition-all'
                placeholder='Search record types (e.g. Task, Person, Kpi)...'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
      </div>

      <div className='mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
        {loading ? (
            Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className='h-24 bg-white border border-slate-200 rounded-2xl animate-pulse'></div>
            ))
        ) : filteredModels.length === 0 ? (
            <div className='col-span-full py-20 text-center text-slate-500 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200'>
                No matching record types found in the library.
            </div>
        ) : (
            filteredModels.map((model) => (
                <Link 
                    key={model} 
                    href={`/admin/system-models/${model}`}
                    className='group flex items-center p-5 bg-white border border-slate-200 rounded-2xl hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-100/50 transition-all'
                >
                    <div className='h-12 w-12 bg-indigo-50/50 rounded-xl flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all'>
                        <CubeIcon className='h-6 w-6' />
                    </div>
                    <div className='ml-4 flex-1'>
                        <h4 className='text-sm font-bold text-slate-900 capitalize'>{model}</h4>
                        <p className='text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1'>Core Entity</p>
                    </div>
                    <ChevronRightIcon className='h-5 w-5 text-slate-300 group-hover:text-indigo-600 transition-colors' />
                </Link>
            ))
        )}
      </div>

      <div className='mt-12 p-8 bg-slate-900 rounded-3xl text-white relative overflow-hidden'>
          <div className='absolute top-0 right-0 p-12 opacity-10'>
              <CubeIcon className='h-32 w-32' />
          </div>
          <div className='relative z-10 max-w-2xl'>
              <h4 className='text-lg font-bold'>Advanced Inspector Protocol</h4>
              <p className='text-slate-400 text-sm mt-2 leading-relaxed'>
                  The Data Inspector provides direct visibility into your organization's record library. While restricted to your account context, manual edits here affect the primary data store. This utility is intended for advanced validation, auditing, and maintenance of core business entities.
              </p>
          </div>
      </div>
    </div>
  );
}
