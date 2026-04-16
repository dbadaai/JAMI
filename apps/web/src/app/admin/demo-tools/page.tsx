'use client';

import { useState } from 'react';
import { jamiFetch } from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import { BeakerIcon, ExclamationTriangleIcon, TrashIcon, CheckCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import ConfirmationModal from '@/components/shared/ConfirmationModal';

type ActionType = 'seed' | 'reset';

export default function DemoToolsPage() {
  const [loading, setLoading] = useState<ActionType | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [modalType, setModalType] = useState<ActionType | null>(null);

  const handleActionExecution = async (action: ActionType) => {
    setModalType(null);
    setLoading(action);
    setMessage(null);

    try {
      const data = await jamiFetch<{ message: string }>(`/demo-tools/${action}`, {
        method: 'POST',
      });

      setMessage({ 
          type: 'success', 
          text: action === 'seed' 
            ? 'Success! Your organization has been initialized with demo records.' 
            : 'Account data has been cleared successfully.' 
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Operation failed' });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className='p-8 max-w-6xl mx-auto'>
      <PageHeader 
        title='System Engineering Tools' 
        description='Manage the state of your business environment, seed demo data, or reset organization records.' 
      />

      <div className='mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2'>
        {/* Setup Data */}
        <div className='bg-white overflow-hidden shadow-sm rounded-3xl border border-slate-200 group hover:border-indigo-200 transition-all'>
          <div className='p-8'>
            <div className='flex items-center'>
              <div className='flex-shrink-0 bg-indigo-50 rounded-2xl p-4 group-hover:bg-indigo-100 transition-colors'>
                <BeakerIcon className='h-7 w-7 text-indigo-600' aria-hidden='true' />
              </div>
              <div className='ml-5'>
                <h3 className='text-lg font-bold text-slate-900'>Synthesize Demo Data</h3>
                <p className='text-sm text-slate-500 mt-1'>Populate your organization with standard personas, tasks, and risks.</p>
              </div>
            </div>
            <div className='mt-10'>
              <button
                onClick={() => setModalType('seed')}
                disabled={!!loading}
                className='w-full inline-flex justify-center items-center px-6 py-4 border border-transparent text-sm font-bold rounded-2xl shadow-lg shadow-indigo-100 text-white bg-indigo-600 hover:bg-indigo-500 transition-all focus:outline-none disabled:opacity-50'
              >
                {loading === 'seed' ? (
                    <>
                        <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                        Generating Environment...
                    </>
                ) : 'Run Initialization'}
              </button>
            </div>
          </div>
        </div>

        {/* Clear Data */}
        <div className='bg-white overflow-hidden shadow-sm rounded-3xl border border-rose-100 group hover:border-rose-200 transition-all'>
          <div className='p-8'>
            <div className='flex items-center'>
              <div className='flex-shrink-0 bg-rose-50 rounded-2xl p-4 group-hover:bg-rose-100 transition-colors'>
                <TrashIcon className='h-7 w-7 text-rose-600' aria-hidden='true' />
              </div>
              <div className='ml-5'>
                <h3 className='text-lg font-bold text-slate-900'>Factory Reset Account</h3>
                <p className='text-sm text-rose-600/70 font-semibold mt-1'>Permanently purge all organizational records.</p>
              </div>
            </div>
            <div className='mt-10'>
              <button
                onClick={() => setModalType('reset')}
                disabled={!!loading}
                className='w-full inline-flex justify-center items-center px-6 py-4 border border-transparent text-sm font-bold rounded-2xl shadow-lg shadow-rose-100 text-white bg-rose-600 hover:bg-rose-500 transition-all focus:outline-none disabled:opacity-50'
              >
                {loading === 'reset' ? (
                    <>
                        <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                        Purging Data...
                    </>
                ) : 'Clear My Organization'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {message && (
        <div className={`mt-10 p-5 rounded-3xl flex items-start animate-in fade-in slide-in-from-top-4 duration-300 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'}`}>
            {message.type === 'success' ? (
                <CheckCircleIcon className='h-6 w-6 mr-4 mt-0.5 text-emerald-600' />
            ) : (
                <ExclamationTriangleIcon className='h-6 w-6 mr-4 mt-0.5 text-rose-600' />
            )}
            <div>
                <p className='text-sm font-black'>{message.type === 'success' ? 'Operation Completed' : 'System Error'}</p>
                <p className='text-sm opacity-90 mt-1 leading-relaxed font-semibold'>{message.text}</p>
            </div>
        </div>
      )}

      <div className='mt-12 bg-slate-50 border border-slate-200 rounded-3xl p-8'>
        <h4 className='text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center mb-3'>
            <ArrowPathIcon className="h-4 w-4 mr-2" />
            Infrastructure Capability
        </h4>
        <p className='text-sm text-slate-600 leading-relaxed font-medium'>
          Initializing data setup is idempotent for core structures. Records with matching unique identifiers will be updated rather than duplicated, allowing for safe re-runs after system upgrades.
        </p>
      </div>

      <ConfirmationModal 
        isOpen={modalType === 'seed'}
        onClose={() => setModalType(null)}
        onConfirm={() => handleActionExecution('seed')}
        title="Initialize Demo Environment"
        description="This will populate your organization with personas, sites, departments, and business records. Existing core structures will be matched by code. Proceed?"
        confirmText="Initialize Data"
      />

      <ConfirmationModal 
        isOpen={modalType === 'reset'}
        onClose={() => setModalType(null)}
        onConfirm={() => handleActionExecution('reset')}
        title="DANGER: Purge All Organization Data"
        description="This action is irreversible. All employees, tasks, kpis, objectives, and risks associated with this organization account will be permanently deleted."
        confirmText="Delete All Data"
        isDestructive
        requiresVerificationText="PURGE"
      />
    </div>
  );
}
