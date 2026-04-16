'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { PlusIcon, BuildingOfficeIcon, GlobeAltIcon, IdentificationIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { jamiFetch } from '@/lib/api';

interface Company {
  id: string;
  name: string;
  registrationNumber: string | null;
  domain: string | null;
  industry: string | null;
  hqAddress: string | null;
  status: string;
}

export default function CompaniesPage() {
  const [items, setItems] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const data = await jamiFetch<Company[]>('organization/companies');
      if (Array.isArray(data)) setItems(data);
    } catch (err) {
      console.error('Failed to fetch companies', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-8'>
      <div className='flex justify-between items-center'>
        <PageHeader 
          title='Companies' 
          description='Manage your legal entities and business units.' 
        />
        <button className='inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none'>
          <PlusIcon className='-ml-1 mr-2 h-5 w-5' />
          Add Company
        </button>
      </div>

      <div className='mt-8 flex flex-col'>
        <div className='-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8'>
          <div className='inline-block min-w-full py-2 align-middle md:px-6 lg:px-8'>
            <div className='overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
              <table className='min-w-full divide-y divide-gray-300'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6'>Entity Name</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Registration</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Domain</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Status</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 bg-white'>
                  {loading ? (
                    <tr><td colSpan={4} className='py-4 text-center text-sm text-gray-500'>Loading companies...</td></tr>
                  ) : items.length === 0 ? (
                    <tr><td colSpan={4} className='py-4 text-center text-sm text-gray-500'>No companies found. Seed the demo to get started.</td></tr>
                  ) : items.map((item) => (
                    <tr key={item.id}>
                      <td className='whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6'>
                        <div className='flex items-center'>
                          <div className='h-10 w-10 flex-shrink-0 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600'>
                            <BuildingOfficeIcon className='h-6 w-6' />
                          </div>
                          <div className='ml-4'>
                            <div className='font-medium text-gray-900'>{item.name}</div>
                            <div className='text-gray-500 text-xs flex items-center'>
                                <MapPinIcon className='h-3 w-3 mr-1'/> {item.hqAddress || 'No Address'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                        <div className='flex items-center'>
                            <IdentificationIcon className='h-4 w-4 mr-1 text-gray-400'/> {item.registrationNumber || '-'}
                        </div>
                      </td>
                      <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                        <div className='text-gray-900 flex items-center'>
                            <GlobeAltIcon className='h-4 w-4 mr-1 text-gray-400'/> {item.domain || '-'}
                        </div>
                        <div className='text-xs text-gray-400'>{item.industry || 'General'}</div>
                      </td>
                      <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${item.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
