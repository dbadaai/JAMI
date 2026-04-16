'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';

interface KpiReadingFormProps {
  kpiId: string;
}

export default function KpiReadingForm({ kpiId }: KpiReadingFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    readingDate: new Date().toISOString().substring(0, 16),
    periodType: 'MONTH',
    periodLabel: 'Q2 April',
    actualValue: '',
    commentary: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddReading = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.actualValue) return;

    setLoading(true);
    try {
      await jamiFetch(`kpis/${kpiId}/readings`, {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          actualValue: parseFloat(formData.actualValue),
          readingDate: new Date(formData.readingDate).toISOString(),
        })
      });
      
      // Reset form partially
      setFormData(prev => ({
        ...prev,
        actualValue: '',
        commentary: '',
      }));
      router.refresh();
      alert('Reading Logged!');
    } catch (e) {
      alert('Failed to log reading. See console for details.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAddReading} className="flex flex-wrap items-end gap-x-4 gap-y-4 bg-gray-50 border border-gray-200 mt-2 p-4 rounded-md">
      <div className="w-full flex justify-between items-center bg-gray-100 -mx-4 -mt-4 px-4 py-2 border-b border-gray-200 mb-2 rounded-t-md">
        <h4 className="text-sm font-semibold text-gray-900">Record Manual Reading</h4>
      </div>

      <div className="flex-1 min-w-[200px] flex items-center gap-x-4">
        <div>
           <label className="block text-xs font-medium text-gray-700 mb-1">Observation Date</label>
           <input 
             type="datetime-local" 
             required
             name="readingDate"
             value={formData.readingDate} 
             onChange={handleChange}
             className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-xs sm:leading-6"
           />
        </div>
        <div>
           <label className="block text-xs font-medium text-gray-700 mb-1">Period Type</label>
           <select 
             name="periodType"
             value={formData.periodType} 
             onChange={handleChange}
             className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-xs sm:leading-6"
           >
              <option value="DAY">Day</option>
              <option value="WEEK">Week</option>
              <option value="MONTH">Month</option>
              <option value="QUARTER">Quarter</option>
              <option value="YEAR">Year</option>
           </select>
        </div>
        <div>
           <label className="block text-xs font-medium text-gray-700 mb-1">Period Label</label>
           <input 
             type="text" 
             name="periodLabel"
             required
             placeholder="e.g. Q1"
             value={formData.periodLabel} 
             onChange={handleChange}
             className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-xs sm:leading-6"
           />
        </div>
      </div>

      <div className="w-px h-10 bg-gray-300 hidden md:block"></div>

      <div className="flex-1 min-w-[300px] flex items-center gap-x-4">
        <div>
           <label className="block text-xs font-bold text-gray-900 mb-1">Actual Value *</label>
           <input 
             type="number" 
             step="any"
             required
             name="actualValue"
             value={formData.actualValue} 
             onChange={handleChange}
             className="w-24 font-bold text-indigo-600 rounded-md border-0 py-1.5 shadow-sm ring-1 ring-inset ring-indigo-300 sm:text-sm sm:leading-6"
           />
        </div>

        <div className="flex-1">
           <label className="block text-xs font-medium text-gray-700 mb-1">Commentary / Notes</label>
           <input 
             type="text" 
             name="commentary"
             value={formData.commentary} 
             onChange={handleChange}
             className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-xs sm:leading-6"
           />
        </div>
      </div>

      <button 
        type="submit"
        disabled={loading || !formData.actualValue || !formData.periodLabel}
        className="w-full md:w-auto h-9 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm ring-1 ring-inset ring-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Add Reading'}
      </button>

    </form>
  );
}
