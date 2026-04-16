'use client';

import { useState } from 'react';
import { TrashIcon, ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { jamiFetch } from '@/lib/api';

interface DeleteButtonProps {
  endpoint: string;
  onSuccess?: () => void;
  confirmMessage?: string;
  label?: string;
}

export default function DeleteButton({ endpoint, onSuccess, confirmMessage, label }: DeleteButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await jamiFetch(endpoint, { method: 'DELETE' });
      setShowConfirm(false);
      if (onSuccess) {
        onSuccess();
      } else {
        window.location.reload();
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className='p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all'
        title='Delete'
      >
        <TrashIcon className='h-4 w-4' />
      </button>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-slate-100 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowConfirm(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-50 transition-colors"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 bg-rose-50 rounded-2xl p-3">
                <ExclamationTriangleIcon className="h-7 w-7 text-rose-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-slate-900">Confirm Deletion</h3>
                <p className="mt-2 text-sm font-semibold text-slate-500 leading-relaxed">
                  {confirmMessage || 'This record will be permanently deleted. This action cannot be undone.'}
                </p>
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-3 text-sm font-bold text-white bg-rose-600 rounded-xl hover:bg-rose-500 shadow-lg shadow-rose-100 transition-all disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
