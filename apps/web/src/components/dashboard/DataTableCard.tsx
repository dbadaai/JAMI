import React from 'react';
import EmptyState from '../shared/EmptyState';
import LoadingSkeleton from '../shared/LoadingSkeleton';

interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
}

interface DataTableCardProps<T> {
  title: string;
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: React.ElementType;
  footerLink?: {
    label: string;
    href: string;
  };
}

export default function DataTableCard<T>({ 
  title, 
  columns, 
  data, 
  loading, 
  emptyMessage = 'No records found.',
  emptyIcon,
  footerLink
}: DataTableCardProps<T>) {
  return (
    <div className="rounded-lg bg-white shadow ring-1 ring-black/5 overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-base font-semibold leading-7 text-gray-900">{title}</h3>
      </div>
      
      <div className="flex-1 overflow-x-auto">
        {loading ? (
          <div className="p-6">
            <LoadingSkeleton />
            <div className="mt-4"><LoadingSkeleton /></div>
          </div>
        ) : data.length === 0 ? (
          <EmptyState title="No content" description={emptyMessage} icon={emptyIcon} />
        ) : (
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {data.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-gray-50 transition-colors">
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {col.accessor(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {footerLink && (
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <a href={footerLink.href} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            {footerLink.label} &rarr;
          </a>
        </div>
      )}
    </div>
  );
}
