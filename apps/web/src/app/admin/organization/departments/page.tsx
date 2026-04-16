'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { PlusIcon, PuzzlePieceIcon, UserGroupIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline';
import { jamiFetch } from '@/lib/api';

interface Department {
  id: string;
  name: string;
  code: string;
  company?: { name: string };
  parent?: { name: string };
  status: string;
}

export default function DepartmentsPage() {
  const [items, setItems] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const data = await jamiFetch<Department[]>('organization/departments');
      if (Array.isArray(data)) setItems(data);
    } catch (err) {
      console.error('Failed to fetch departments', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-8'>
      <div className='flex justify-between items-center'>
        <PageHeader 
          title='Departments' 
          description='Manage the functional divisions of your organization.' 
        />
        <button className='inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none'>
          <PlusIcon className='-ml-1 mr-2 h-5 w-5' />
          Add Department
        </button>
      </div>

      <div className='mt-8 flex flex-col'>
        <div className='-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8'>
          <div className='inline-block min-w-full py-2 align-middle md:px-6 lg:px-8'>
            <div className='overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
              <table className='min-w-full divide-y divide-gray-300'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6'>Department</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Code</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Company</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Hierarchy</th>
                    <th className='px-3 py-3.5 text-left text-sm font-semibold text-gray-900'>Status</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 bg-white'>
                  {loading ? (
                    <tr><td colSpan={5} className='py-4 text-center text-sm text-gray-500'>Loading departments...</td></tr>
                  ) : items.length === 0 ? (
                    <tr><td colSpan={5} className='py-4 text-center text-sm text-gray-500'>No departments found.</td></tr>
                  ) : items.map((item) => (
                    <tr key={item.id}>
                      <td className='whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6'>
                        <div className='flex items-center'>
                          <div className='h-10 w-10 flex-shrink-0 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600'>
                            <PuzzlePieceIcon className='h-6 w-6' />
                          </div>
                          <div className='ml-4'>
                            <div className='font-medium text-gray-900'>{item.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                        {item.code}
                      </td>
                      <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                        <div className='flex items-center'>
                            <BuildingOffice2Icon className='h-4 w-4 mr-1 text-gray-400'/> {item.company?.name || 'Default'}
                        </div>
                      </td>
                      <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                        <div className='text-xs text-gray-400 italic'>
                            {item.parent ? `Sub-unit of ${item.parent.name}` : 'Root Division'}
                        </div>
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
