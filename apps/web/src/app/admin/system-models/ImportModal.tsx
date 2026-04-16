'use client';

import { useState } from 'react';
import { ArrowUpTrayIcon, XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { jamiFetch } from '@/lib/api';

interface ImportModalProps {
  modelName: string;
  onSuccess: () => void;
  onClose: () => void;
}

export default function ImportModal({ modelName, onSuccess, onClose }: ImportModalProps) {
  const [loading, setLoading] = useState(false);
  const [csvContent, setCsvContent] = useState('');

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvContent.trim()) return;

    setLoading(true);
    try {
      const rows = csvContent.split('\n').filter(r => r.trim());
      if (rows.length < 2) throw new Error('CSV must have a header row and at least one data row.');

      const headers = rows[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      const records = rows.slice(1).map(row => {
          const values = row.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
          const record: any = {};
          headers.forEach((h, i) => {
              record[h] = values[i];
          });
          return record;
      });

      // Bulk create sequentially for now (to avoid complex bulk API right now)
      // Or if we had a bulk endpoint, we'd use it.
      let successCount = 0;
      for (const record of records) {
          try {
              await jamiFetch(`/system-models/${modelName}`, {
                  method: 'POST',
                  body: JSON.stringify(record),
              });
              successCount++;
          } catch (err) {
              console.warn(`Failed to import one record:`, err);
          }
      }

      alert(`Successfully imported ${successCount} out of ${records.length} records.`);
      onSuccess();
      onClose();
    } catch (err: any) {
      alert(`Import failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div>
                <h2 className="text-xl font-bold text-slate-900">Import {modelName} Data</h2>
                <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-bold">CSV Bulk Import</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-500">
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleImport} className="p-8 flex-1 overflow-y-auto">
            <div className="mb-6 bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex items-start">
               <ArrowUpTrayIcon className="h-5 w-5 text-indigo-600 mr-3 mt-0.5" />
               <div className="text-[11px] text-indigo-700 leading-relaxed">
                   Paste CSV content below. The first row must be the headers matching the model fields (e.g., name, status, etc.). Values should be comma-separated. IDs and tenant metadata will be handled automatically.
               </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">CSV Content (Raw)</label>
                <textarea 
                    rows={12}
                    value={csvContent}
                    onChange={(e) => setCsvContent(e.target.value)}
                    placeholder="name,status,industry&#10;Acme Corp,ACTIVE,Tech&#10;Globex,ACTIVE,Defense"
                    className="block w-full rounded-2xl border-slate-200 text-xs font-mono py-4 focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 shadow-inner"
                />
            </div>
          </form>

          <div className="px-8 py-6 border-t border-slate-100 bg-slate-50 flex gap-3">
             <button onClick={onClose} className="flex-1 px-4 py-3 border border-slate-200 text-sm font-bold text-slate-600 rounded-xl hover:bg-white transition-all">
               Cancel
             </button>
             <button 
                onClick={handleImport} 
                disabled={loading || !csvContent}
                className="flex-[2] inline-flex justify-center items-center px-4 py-3 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all disabled:opacity-50"
             >
               {loading ? 'Importing...' : (
                   <>
                    <CheckIcon className="h-5 w-5 mr-2" />
                    Confirm Bulk Import
                   </>
               )}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
