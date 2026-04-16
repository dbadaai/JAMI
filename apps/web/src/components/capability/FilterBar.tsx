'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MagnifyingGlassIcon as Search } from '@heroicons/react/24/outline';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterDefinition {
  queryKey: string;
  options: FilterOption[];
  placeholder?: string;
}

interface Props {
  searchPlaceholder?: string;
  filters?: FilterDefinition[];
}

export function FilterBar({ searchPlaceholder = 'Search...', filters = [] }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Reset to page 1 when filtering
    params.delete('page');
    router.push(`?${params.toString()}`);
  }

  return (
    <div className="bg-white p-4 shadow-sm rounded-lg border border-gray-200 mb-6 flex flex-col sm:flex-row gap-4 items-center">
      <div className="relative flex-grow w-full">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
        </div>
        <input
          type="text"
          className="block w-full rounded-md border-0 py-1.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
          placeholder={searchPlaceholder}
          defaultValue={searchParams.get('search') || ''}
          onBlur={(e) => handleChange('search', e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleChange('search', e.currentTarget.value);
            }
          }}
        />
      </div>

      {filters.map(filter => (
        <select
          key={filter.queryKey}
          className="block w-full sm:w-auto rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
          value={searchParams.get(filter.queryKey) || ''}
          onChange={(e) => handleChange(filter.queryKey, e.target.value)}
        >
          <option value="">{filter.placeholder || 'All'}</option>
          {filter.options.map(opt => (
             <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ))}
    </div>
  );
}
