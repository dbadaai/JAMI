'use client';

import { useState, useEffect } from 'react';
import { jamiFetch } from '@/lib/api';
import PageHeader from '@/components/shared/PageHeader';
import EntitySelector from '@/components/shared/EntitySelector';
import ConfirmationModal from '@/components/shared/ConfirmationModal';
import { 
  UserCircleIcon, 
  TrashIcon, 
  PlusIcon,
  ShieldCheckIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  XMarkIcon,
  CheckIcon,
  ArrowPathIcon,
  UserPlusIcon,
  KeyIcon,
} from '@heroicons/react/24/outline';

interface User {
  id: string;
  email: string;
  username: string;
  isActive: boolean;
  person: {
    fullName: string;
    employeeCode: string;
  };
  userRoles: {
    role: {
      name: string;
    };
  }[];
}

const EMPTY_FORM = {
  personId: '',
  email: '',
  username: '',
  authProvider: 'LOCAL',
  roleId: '', // Optional initial role
};

export default function UsersAdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [roleTarget, setRoleTarget] = useState<User | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [assigningRole, setAssigningRole] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await jamiFetch<User[]>('/users');
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.personId) { setFormError('Please select an employee.'); return; }
    if (!form.email) { setFormError('Email is required.'); return; }

    setSubmitting(true);
    setFormError(null);
    try {
      const res = await jamiFetch<any>('/users', {
        method: 'POST',
        body: JSON.stringify({
          personId: form.personId,
          email: form.email,
          username: form.username || undefined,
          authProvider: form.authProvider,
          isActive: true,
        }),
      });

      // If a role was selected, assign it immediately
      if (form.roleId && res.id) {
          await jamiFetch(`/users/${res.id}/roles`, {
              method: 'POST',
              body: JSON.stringify({ roleId: form.roleId }),
          });
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      fetchUsers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await jamiFetch(`/users/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      fetchUsers();
    } catch (err: any) {
      alert(`Error deactivating user: ${err.message}`);
      setDeleteTarget(null);
    }
  };

  const handleAssignRole = async () => {
      if (!roleTarget || !selectedRoleId) return;
      setAssigningRole(true);
      try {
          await jamiFetch(`/users/${roleTarget.id}/roles`, {
              method: 'POST',
              body: JSON.stringify({ roleId: selectedRoleId }),
          });
          setRoleTarget(null);
          setSelectedRoleId('');
          fetchUsers();
      } catch (err: any) {
          alert(`Error assigning role: ${err.message}`);
      } finally {
          setAssigningRole(false);
      }
  };

  const handleRemoveRole = async (userRoleId: string) => {
      if (!confirm('Are you sure you want to remove this role assignment?')) return;
      try {
          await jamiFetch(`/users/roles/${userRoleId}`, { method: 'DELETE' });
          fetchUsers();
      } catch (err: any) {
          alert(`Error removing role: ${err.message}`);
      }
  };

  const getInitials = (name: string) =>
    name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '?';

  return (
    <div className='p-8 max-w-6xl mx-auto'>
      <PageHeader 
        title='User Management' 
        description='Link employees to login accounts and control platform access.'
        backHref='/admin'
        backLabel='Back to Admin Console'
      >
        <button 
          onClick={() => setShowForm(v => !v)}
          className='inline-flex items-center gap-2 px-5 py-2.5 border border-transparent text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 text-white bg-indigo-600 hover:bg-indigo-500 transition-all'
        >
          {showForm ? <XMarkIcon className='h-4 w-4' /> : <PlusIcon className='h-4 w-4' />}
          {showForm ? 'Cancel' : 'Create Login Account'}
        </button>
      </PageHeader>

      {/* Create User Form */}
      {showForm && (
        <div className='mb-10 bg-white rounded-3xl shadow-sm border border-indigo-100 p-8 animate-in slide-in-from-top-4 duration-300'>
          <h3 className='text-sm font-bold text-indigo-600 uppercase tracking-widest mb-6'>New Login Account</h3>
          
          {formError && (
            <div className='mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center text-rose-700 text-sm font-semibold'>
              <ExclamationCircleIcon className='h-5 w-5 mr-3 flex-shrink-0' />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
            <div className='sm:col-span-2'>
              <EntitySelector
                label='Link to Employee Record'
                endpoint='organization/people'
                value={form.personId}
                onChange={(id) => setForm(f => ({ ...f, personId: id }))}
                placeholder='Search and select employee...'
                required
                displayField='fullName'
                subField='primaryEmail'
              />
            </div>

            <div>
              <label className='block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5'>
                Login Email *
              </label>
              <input
                type='email'
                required
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder='employee@company.com'
                className='block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all'
              />
            </div>

            <div>
              <label className='block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5'>
                Username (optional)
              </label>
              <input
                type='text'
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder='e.g. sarah.ceo'
                className='block w-full rounded-xl border-slate-200 py-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm transition-all'
              />
            </div>

            <div>
              <EntitySelector
                label='Initial Role (optional)'
                endpoint='system-models/role'
                value={form.roleId}
                onChange={(id) => setForm(f => ({ ...f, roleId: id }))}
                placeholder='Select a role...'
                displayField='name'
                subField='description'
              />
            </div>

            <div className='sm:col-span-2 flex justify-end gap-3 pt-2'>
              <button 
                type='button'
                onClick={() => { setShowForm(false); setForm(EMPTY_FORM); setFormError(null); }}
                className='text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors px-4 py-2'
              >
                Discard
              </button>
              <button
                type='submit'
                disabled={submitting}
                className='inline-flex items-center gap-2 px-8 py-3.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-500 disabled:opacity-50 transition-all'
              >
                {submitting ? (
                  <><ArrowPathIcon className='h-4 w-4 animate-spin' /> Creating...</>
                ) : (
                  <><CheckIcon className='h-4 w-4' /> Create Account</>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div className='mt-2 flex flex-col'>
        <div className='flex justify-between items-center mb-5'>
          <h3 className='text-xs font-bold text-slate-400 uppercase tracking-widest'>
            Active Login Accounts ({users.length})
          </h3>
        </div>

        {error && (
          <div className='mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center text-rose-700 text-sm font-semibold'>
            <ExclamationCircleIcon className='h-5 w-5 mr-3 flex-shrink-0' />
            {error}
          </div>
        )}

        <div className='overflow-hidden bg-white shadow-sm border border-slate-200 rounded-3xl'>
          <table className='min-w-full divide-y divide-slate-100'>
            <thead className='bg-slate-50'>
              <tr>
                <th className='py-3.5 pl-6 pr-3 text-left text-xs font-bold text-slate-500 uppercase tracking-widest'>Employee</th>
                <th className='px-3 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-widest'>Roles</th>
                <th className='px-3 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-widest'>Status</th>
                <th className='relative py-3.5 pl-3 pr-6'><span className='sr-only'>Actions</span></th>
              </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
              {loading ? (
                <tr>
                  <td colSpan={4} className='py-16 text-center'>
                    <div className='flex flex-col items-center justify-center gap-3 text-slate-400'>
                      <ArrowPathIcon className='h-6 w-6 animate-spin' />
                      <span className='text-sm font-semibold'>Loading accounts...</span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className='py-16 text-center'>
                    <div className='flex flex-col items-center gap-3'>
                      <div className='bg-slate-100 rounded-2xl p-5'>
                        <UserCircleIcon className='h-10 w-10 text-slate-300' />
                      </div>
                      <p className='text-sm font-bold text-slate-500'>No login accounts yet</p>
                      <p className='text-xs text-slate-400 max-w-sm'>
                        Create an account by clicking "Create Login Account" above and linking it to an imported employee.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className='hover:bg-slate-50 transition-colors'>
                    <td className='whitespace-nowrap py-4 pl-6 pr-3'>
                      <div className='flex items-center gap-3'>
                        <div className={`h-9 w-9 flex-shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-black shadow`}>
                          {getInitials(u.person.fullName)}
                        </div>
                        <div>
                          <div className='text-sm font-bold text-slate-900'>{u.person.fullName}</div>
                          <div className='flex items-center text-xs text-slate-400 font-semibold mt-0.5'>
                            <EnvelopeIcon className='h-3 w-3 mr-1' />
                            {u.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                      <div className='flex flex-wrap gap-1 items-center'>
                        {(u as any).userRoles.map((ur: any) => (
                          <div key={ur.id} className="group relative">
                            <span className='inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-700/10'>
                                {ur.role.name}
                                <button 
                                    onClick={() => handleRemoveRole(ur.id)}
                                    className="ml-1 opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-600 transition-all"
                                >
                                    <XMarkIcon className="h-3 w-3" />
                                </button>
                            </span>
                          </div>
                        ))}
                        <button 
                            onClick={() => setRoleTarget(u)}
                            className="p-1 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all"
                            title="Add Role"
                        >
                            <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                    <td className='whitespace-nowrap px-3 py-4'>
                      <span className={`inline-flex items-center rounded-xl px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${u.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-slate-50 text-slate-600 ring-slate-500/10'}`}>
                        {u.isActive ? '● Active' : '○ Deactivated'}
                      </span>
                    </td>
                    <td className='relative whitespace-nowrap py-4 pl-3 pr-6 text-right'>
                      <button
                        onClick={() => setDeleteTarget(u)}
                        className='text-slate-300 hover:text-rose-500 transition-colors p-2 hover:bg-rose-50 rounded-xl'
                        title='Deactivate Account'
                      >
                        <TrashIcon className='h-4 w-4' />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Info */}
      <div className='mt-12 bg-slate-900 rounded-3xl p-8 flex items-start gap-5 relative overflow-hidden'>
        <div className='absolute top-0 right-0 p-10 opacity-5'>
          <ShieldCheckIcon className='h-32 w-32 text-white' />
        </div>
        <div className='bg-white/10 p-3 rounded-2xl flex-shrink-0'>
          <ShieldCheckIcon className='h-6 w-6 text-white' />
        </div>
        <div className='relative z-10'>
          <h4 className='text-sm font-bold text-white'>Access Control Policy</h4>
          <p className='text-slate-400 text-sm mt-1 leading-relaxed'>
            Creating a login account allows an employee to sign in and access the platform. 
            Access rights are controlled by Roles assigned to each account. 
            Deactivating an account removes login access without deleting the employee record.
          </p>
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title='Deactivate Login Account'
        description={`Remove login access for ${deleteTarget?.person.fullName}? Their employee record will remain intact. You can re-create the account at any time.`}
        confirmText='Deactivate Account'
        isDestructive
      />

      {/* Role Assignment Modal */}
      {roleTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setRoleTarget(null)} />
            <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-slate-100 animate-in zoom-in-95 duration-200">
                <div className="flex items-start gap-4 mb-6">
                    <div className="flex-shrink-0 bg-indigo-50 rounded-2xl p-3">
                        <KeyIcon className="h-7 w-7 text-indigo-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Assign New Role</h3>
                        <p className="mt-1 text-sm font-semibold text-slate-500">
                            Selecting a role for <span className="text-indigo-600">{roleTarget.person.fullName}</span>
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    <EntitySelector
                        label="Select Permissions Role"
                        endpoint="system-models/role"
                        value={selectedRoleId}
                        onChange={setSelectedRoleId}
                        placeholder="Choose a role..."
                        displayField="name"
                        subField="description"
                    />
                </div>

                <div className="mt-8 flex gap-3">
                    <button
                        onClick={() => { setRoleTarget(null); setSelectedRoleId(''); }}
                        className="flex-1 py-3 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleAssignRole}
                        disabled={assigningRole || !selectedRoleId}
                        className="flex-1 py-3 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
                    >
                        {assigningRole ? 'Assigning...' : 'Confirm Assignment'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
