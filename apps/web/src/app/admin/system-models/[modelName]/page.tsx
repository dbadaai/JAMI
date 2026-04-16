'use client';

import { useState, useEffect, use } from 'react';
import { jamiFetch } from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import { 
  CubeIcon, 
  TrashIcon, 
  ChevronLeftIcon,
  PencilSquareIcon,
  XMarkIcon,
  CheckIcon,
  ArrowUpTrayIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ImportModal from '../ImportModal';
import ConfirmationModal from '@/components/shared/ConfirmationModal';

export default function GenericModelInspectorPage({ params }: { params: Promise<{ modelName: string }> }) {
  const router = useRouter();
  const { modelName } = use(params);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [modelName]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const records = await jamiFetch<any[]>(`/system-models/${modelName}`);
      setData(records);
    } catch (err) {
      console.error(`Failed to fetch ${modelName}`, err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await jamiFetch(`/system-models/${modelName}/${deleteTarget}`, { method: 'DELETE' });
      setDeleteTarget(null);
      fetchData();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
      setDeleteTarget(null);
    }
  };

  const handleEdit = (record: any) => {
    setEditingRecord({ ...record });
    setIsModalOpen(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    try {
        // Remove internal fields before sending patch
        const { id, createdAt, updatedAt, tenantId, ...rest } = editingRecord;
        await jamiFetch(`/system-models/${modelName}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(rest),
        });
        setIsModalOpen(false);
        setEditingRecord(null);
        fetchData();
    } catch (err: any) {
        alert(`Error: ${err.message}`);
    }
  };

  // Determine headers from first record - hide system/internal metadata from founder view
  const HIDDEN_FIELDS = ['tenantId', 'deletedAt', 'updatedAt', 'aiSummary', 'aiCategory', 'aiInsight', 'embedding'];
  const PRIORITY_FIELDS = ['id', 'name', 'title', 'code', 'fullName', 'status', 'createdAt'];
  const allHeaders = data.length > 0 
    ? Object.keys(data[0]).filter(k => !HIDDEN_FIELDS.includes(k)) 
    : PRIORITY_FIELDS;
  // Sort priority fields first
  const headers = [
    ...PRIORITY_FIELDS.filter(f => allHeaders.includes(f)),
    ...allHeaders.filter(f => !PRIORITY_FIELDS.includes(f))
  ];

  return (
    <div className='p-8'>
      <div className='flex items-center space-x-4 mb-4 justify-between'>
        <div className='flex items-center space-x-4'>
            <Link href='/admin/system-models' className='p-2 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all'>
                <ChevronLeftIcon className='h-5 w-5 text-gray-400' />
            </Link>
            <div className='h-6 w-px bg-gray-200'></div>
            <PageHeader 
                title={modelName.charAt(0).toUpperCase() + modelName.slice(1)} 
                description={`Advanced inspector for the ${modelName} entity.`} 
            />
        </div>
        <button 
            onClick={() => setIsImportModalOpen(true)}
            className='inline-flex items-center px-4 py-2 bg-white border border-slate-200 text-sm font-bold text-indigo-600 rounded-xl hover:bg-indigo-50 transition-all gap-2 shadow-sm'
        >
            <ArrowUpTrayIcon className='h-5 w-5' />
            Import CSV
        </button>
      </div>

      <div className='mt-8 overflow-hidden bg-white shadow-sm ring-1 ring-black ring-opacity-5 md:rounded-2xl border border-slate-200'>

        <div className="overflow-x-auto">
            <table className='min-w-full divide-y divide-gray-300'>
                <thead className='bg-slate-50'>
                <tr>
                    {headers.slice(0, 7).map(header => (
                        <th key={header} className='py-3.5 px-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest'>
                            {header}
                        </th>
                    ))}
                    <th className='relative py-3.5 pl-3 pr-4 sm:pr-6'>
                        <span className='sr-only'>Actions</span>
                    </th>
                </tr>
                </thead>
                <tbody className='divide-y divide-gray-200'>
                {loading ? (
                    <tr><td colSpan={8} className='py-12 text-center text-sm text-gray-500'>Loading records...</td></tr>
                ) : data.length === 0 ? (
                    <tr><td colSpan={8} className='py-12 text-center text-sm text-gray-500'>No records found in this tenant.</td></tr>
                ) : (
                    data.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        {headers.slice(0, 7).map(header => (
                            <td key={header} className='whitespace-nowrap py-4 px-3 text-[11px] text-slate-600 font-mono overflow-hidden max-w-[150px] truncate'>
                                {String(record[header] ?? '-')}
                            </td>
                        ))}
                        <td className='relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6'>
                            <div className="flex justify-end gap-2 text-slate-400">
                                <button onClick={() => handleEdit(record)} className='hover:text-indigo-600 p-1.5 hover:bg-indigo-50 rounded transition-all'>
                                    <PencilSquareIcon className='h-4 w-4' />
                                </button>
                                <button onClick={() => handleDelete(record.id)} className='hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded transition-all'>
                                    <TrashIcon className='h-4 w-4' />
                                </button>
                            </div>
                        </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
        </div>
      </div>

      {/* Basic Generic Editor Modal */}
      {isModalOpen && editingRecord && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
            <div className="w-screen max-w-md">
              <div className="flex h-full flex-col bg-white shadow-2xl">
                <div className="px-6 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <h2 className="text-lg font-bold text-slate-900 capitalize">Edit {modelName}</h2>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-500">
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={saveEdit} className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
                  {Object.keys(editingRecord).map(key => {
                      if (['id', 'tenantId', 'createdAt', 'updatedAt'].includes(key)) return null;
                      if (typeof editingRecord[key] === 'object' && editingRecord[key] !== null) return null; // Skip relations for now
                      
                      return (
                        <div key={key}>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">{key}</label>
                            <input 
                                type="text" 
                                value={String(editingRecord[key] ?? '')}
                                onChange={(e) => setEditingRecord({...editingRecord, [key]: e.target.value})}
                                className="block w-full rounded-xl border-slate-200 text-xs py-2.5 focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50"
                            />
                        </div>
                      );
                  })}
                </form>

                <div className="px-6 py-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl hover:bg-white transition-all">
                    Cancel
                  </button>
                  <button onClick={saveEdit} className="flex-1 inline-flex justify-center items-center px-4 py-3 border border-transparent text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
                    <CheckIcon className="h-4 w-4 mr-2" />
                    Apply Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isImportModalOpen && (
        <ImportModal 
            modelName={modelName}
            onSuccess={fetchData}
            onClose={() => setIsImportModalOpen(false)}
        />
      )}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={`Delete ${modelName.charAt(0).toUpperCase() + modelName.slice(1)} Record`}
        description={`This record will be permanently removed from your organization's data. This action cannot be undone. Are you sure you want to continue?`}
        confirmText="Delete Record"
        isDestructive
      />
    </div>
  );
}
