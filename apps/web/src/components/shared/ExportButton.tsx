'use client';

import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface ExportButtonProps {
  data: any[];
  filename: string;
}

export default function ExportButton({ data, filename }: ExportButtonProps) {
  const downloadCSV = () => {
    if (!data || data.length === 0) {
      alert('No data available to export.');
      return;
    }

    // Determine headers from first object
    const headers = Object.keys(data[0]).filter(k => typeof data[0][k] !== 'object' || data[0][k] === null);
    
    // Create CSV rows
    const csvRows = [
      headers.join(','), // header row
      ...data.map(row => 
        headers.map(header => {
          const val = row[header];
          const escaped = String(val ?? '').replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(',')
      )
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={downloadCSV}
      className='inline-flex items-center px-4 py-2 border border-slate-200 shadow-sm text-sm font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 transition-all gap-2'
    >
      <ArrowDownTrayIcon className='h-5 w-5 text-slate-400' />
      Export CSV
    </button>
  );
}
