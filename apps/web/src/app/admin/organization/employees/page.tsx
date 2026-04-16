'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import { 
  PlusIcon, 
  UserIcon, 
  EnvelopeIcon, 
  IdentificationIcon, 
  BuildingOffice2Icon,
  TrashIcon,
  PencilSquareIcon,
  XMarkIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { jamiFetch } from "@/lib/api";
import EmptyState from '@/components/shared/EmptyState';

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  primaryEmail: string;
  employeeCode: string;
  departmentId?: string;
  department?: { name: string };
  team?: { name: string };
  manager?: { fullName: string };
  status: string;
}

export default function EmployeesPage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchPeople();
  }, []);

  const fetchPeople = async () => {
    try {
      const data = await jamiFetch<Person[]>('organization/people');
      if (Array.isArray(data)) setPeople(data);
    } catch (err) {
      console.error('Failed to fetch people', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) return;
    
    try {
      await jamiFetch(`organization/people/${id}`, { method: 'DELETE' });
      fetchPeople();
    } catch (err: any) {
      alert(`Error deleting employee: ${err.message}`);
    }
  };

  const handleEdit = (person: Person) => {
    setEditingPerson({ ...person });
    setIsModalOpen(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPerson) return;

    try {
      await jamiFetch(`organization/people/${editingPerson.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          firstName: editingPerson.firstName,
          lastName: editingPerson.lastName,
          primaryEmail: editingPerson.primaryEmail,
          employeeCode: editingPerson.employeeCode,
          status: editingPerson.status,
        }),
      });
      setIsModalOpen(false);
      setEditingPerson(null);
      fetchPeople();
    } catch (err: any) {
      alert(`Error updating employee: ${err.message}`);
    }
  };

  return (
    <div className='p-8 relative min-h-screen'>
      <PageHeader 
        title='Employee Directory' 
        description='Manage the people records, organizational hierarchy, and access identifiers.' 
      >
        <div className="flex gap-3">
            <button className='inline-flex items-center px-4 py-2.5 border border-transparent shadow-lg shadow-indigo-100 text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-all'>
                <PlusIcon className='-ml-1 mr-2 h-5 w-5' />
                Add Employee
            </button>
        </div>
      </PageHeader>

      <div className='mt-8 flex flex-col'>
        <div className='-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8'>
          <div className='inline-block min-w-full py-2 align-middle md:px-6 lg:px-8'>
            {loading ? (
                <div className="py-20 text-center text-sm text-slate-400">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                    Loading employees...
                </div>
            ) : people.length === 0 ? (
                <EmptyState 
                    title="Directory is Empty" 
                    description="No employees found in your organization account. Add your first team member or initialize demo records."
                    icon={UserIcon}
                    actionLabel="Add First Employee"
                    actionHref="#"
                />
            ) : (
                <div className='overflow-hidden shadow-sm ring-1 ring-black ring-opacity-5 md:rounded-3xl border border-slate-200 bg-white'>
                <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-slate-50'>
                    <tr>
                        <th className='py-4 pl-4 pr-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest sm:pl-6'>Employee / Code</th>
                        <th className='px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest'>Contact Information</th>
                        <th className='px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest'>Department / Team</th>
                        <th className='px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest'>Manager</th>
                        <th className='px-3 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest'>Status</th>
                        <th className='relative py-4 pl-3 pr-4 sm:pr-6'>
                            <span className='sr-only'>Actions</span>
                        </th>
                    </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-100'>
                    {people.map((person) => (
                        <tr key={person.id} className="hover:bg-slate-50 transition-colors">
                        <td className='whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6'>
                            <div className='flex items-center'>
                            <div className='h-10 w-10 flex-shrink-0 bg-indigo-50 rounded-xl flex items-center justify-center font-bold text-indigo-600'>
                                {person.firstName[0]}{person.lastName[0]}
                            </div>
                            <div className='ml-4'>
                                <div className='font-bold text-slate-900'>{person.fullName}</div>
                                <div className='text-[10px] text-slate-500 flex items-center mt-1 font-mono'>
                                    <IdentificationIcon className='h-3 w-3 mr-1 text-slate-300'/> {person.employeeCode}
                                    <span className="mx-2 text-slate-200">|</span>
                                    <span>{person.id.substring(0,8)}</span>
                                </div>
                            </div>
                            </div>
                        </td>
                        <td className='whitespace-nowrap px-3 py-4 text-sm text-gray-500'>
                            <div className='flex items-center text-xs font-semibold text-slate-600'>
                                <EnvelopeIcon className='h-3.5 w-3.5 mr-1.5 text-slate-400'/> {person.primaryEmail}
                            </div>
                        </td>
                        <td className='whitespace-nowrap px-3 py-4 text-sm'>
                            <div className='text-slate-900 font-bold flex items-center text-xs'>
                                <BuildingOffice2Icon className='h-3.5 w-3.5 mr-1.5 text-slate-400'/> {person.department?.name || 'Unassigned'}
                            </div>
                            <div className='text-[10px] text-slate-400 ml-5 font-medium'>{person.team?.name || 'No Team'}</div>
                        </td>
                        <td className='whitespace-nowrap px-3 py-4 text-sm text-slate-500'>
                            <div className='flex items-center text-xs font-medium'>
                                <UserIcon className='h-3.5 w-3.5 mr-1.5 text-slate-400'/> {person.manager?.fullName || 'CEO / Root'}
                            </div>
                        </td>
                        <td className='whitespace-nowrap px-3 py-4 text-sm'>
                            <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${person.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-slate-50 text-slate-600 ring-slate-500/10'}`}>
                            {person.status}
                            </span>
                        </td>
                        <td className='relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6'>
                            <div className="flex justify-end gap-1">
                                <button
                                    onClick={() => handleEdit(person)}
                                    className='text-slate-400 hover:text-indigo-600 p-2 hover:bg-indigo-50 rounded-lg transition-all'
                                    title="Edit Employee"
                                >
                                    <PencilSquareIcon className='h-5 w-5' />
                                </button>
                                <button
                                    onClick={() => handleDelete(person.id, person.fullName)}
                                    className='text-slate-400 hover:text-rose-600 p-2 hover:bg-rose-50 rounded-lg transition-all'
                                    title="Delete Employee"
                                >
                                    <TrashIcon className='h-5 w-5' />
                                </button>
                            </div>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal / Slide-over */}
      {isModalOpen && editingPerson && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setIsModalOpen(false)}></div>
          <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
            <div className="w-screen max-w-md transform transition-all">
              <div className="flex h-full flex-col bg-white shadow-2xl">
                <div className="px-6 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <h2 className="text-lg font-bold text-slate-900">Edit Employee</h2>
                  <button onClick={() => setIsModalOpen(false)} className="rounded-md text-slate-400 hover:text-slate-500">
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={saveEdit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">First Name</label>
                    <input 
                      type="text" 
                      value={editingPerson.firstName}
                      onChange={(e) => setEditingPerson({...editingPerson, firstName: e.target.value})}
                      className="block w-full rounded-xl border-slate-200 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Last Name</label>
                    <input 
                      type="text" 
                      value={editingPerson.lastName}
                      onChange={(e) => setEditingPerson({...editingPerson, lastName: e.target.value})}
                      className="block w-full rounded-xl border-slate-200 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email</label>
                    <input 
                      type="email" 
                      value={editingPerson.primaryEmail}
                      onChange={(e) => setEditingPerson({...editingPerson, primaryEmail: e.target.value})}
                      className="block w-full rounded-xl border-slate-200 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Employee Code</label>
                    <input 
                      type="text" 
                      value={editingPerson.employeeCode}
                      onChange={(e) => setEditingPerson({...editingPerson, employeeCode: e.target.value})}
                      className="block w-full rounded-xl border-slate-200 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status</label>
                    <select 
                      value={editingPerson.status}
                      onChange={(e) => setEditingPerson({...editingPerson, status: e.target.value})}
                      className="block w-full rounded-xl border-slate-200 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>
                </form>

                <div className="px-6 py-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 py-3 border border-slate-200 text-sm font-bold text-slate-600 rounded-xl hover:bg-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveEdit}
                    className="flex-1 inline-flex justify-center items-center px-4 py-3 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
                  >
                    <CheckIcon className="h-5 w-5 mr-2" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
