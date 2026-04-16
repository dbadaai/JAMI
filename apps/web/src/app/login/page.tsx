'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { jamiFetch } from '@/lib/api';
import { 
  UserCircleIcon, 
  ChevronRightIcon, 
  CommandLineIcon,
  ShieldCheckIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';

interface Persona {
  userId: string;
  personId: string;
  companyId: string;
  tenantId: string;
  displayName: string;
  email: string;
  roles: string[];
}

export default function DevLoginPage() {
  const router = useRouter();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);
  const [showManual, setShowManual] = useState(false);
  const [formData, setFormData] = useState({
    tenantId: '00000000-0000-0000-0000-000000000000',
    companyId: '00000000-0000-0000-0000-0000000000c0',
    personId: '00000000-0000-0000-0000-000000000ce0',
  });

  useEffect(() => {
    fetchPersonas();
  }, []);

  const fetchPersonas = async () => {
    try {
      const data = await jamiFetch<Persona[]>('auth/personas');
      setPersonas(data);
    } catch (err) {
      console.error('Failed to fetch personas', err);
    } finally {
      setLoading(false);
    }
  };

  const loginAs = (persona: Persona) => {
    const context = {
        tenantId: persona.tenantId,
        companyId: persona.companyId,
        personId: persona.personId,
    };
    performLogin(context);
  };

  const performLogin = (context: any) => {
    const encoded = encodeURIComponent(JSON.stringify(context));
    const maxAge = 60 * 60 * 24 * 7;
    document.cookie = `jami-dev-context=${encoded}; path=/; max-age=${maxAge}; samesite=lax`;
    window.location.href = '/dashboard';
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(formData);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
            <div className="h-12 w-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-200">
                J
            </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome to JAMI
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Select a persona to explore the platform capabilities.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200 sm:rounded-2xl sm:px-10 border border-slate-100">
          
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <p className="text-sm text-slate-500 font-medium">Loading organization identities...</p>
            </div>
          ) : personas.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-6">
                <div className="h-16 w-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
                    <BriefcaseIcon className="h-10 w-10" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-900">No Identities Found</h3>
                    <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                        Your organization account is currently empty. Run the setup tool to populate your account with demo personas.
                    </p>
                </div>
                <button 
                    onClick={() => router.push('/admin/demo-tools')}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
                >
                    Set Up Demo Data
                </button>
            </div>
          ) : (
            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                   {personas.map((persona) => (
                       <button
                        key={persona.userId}
                        onClick={() => loginAs(persona)}
                        className="group relative flex items-center p-4 border border-slate-200 rounded-xl hover:border-indigo-500 hover:ring-1 hover:ring-indigo-500 transition-all bg-white text-left shadow-sm"
                       >
                           <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                            <UserCircleIcon className="h-8 w-8" />
                           </div>
                           <div className="ml-4 flex-1">
                               <div className="flex items-center justify-between">
                                   <p className="text-sm font-bold text-slate-900">{persona.displayName}</p>
                                   <div className="flex gap-1">
                                       {persona.roles.slice(0, 1).map(role => (
                                           <span key={role} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 uppercase tracking-widest leading-none">
                                               {role}
                                           </span>
                                       ))}
                                   </div>
                               </div>
                               <p className="text-xs text-slate-500 mt-0.5">{persona.email}</p>
                           </div>
                           <ChevronRightIcon className="ml-4 h-5 w-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                       </button>
                   ))}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                    <button 
                        onClick={() => setShowManual(!showManual)}
                        className="flex items-center text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
                    >
                        <CommandLineIcon className="h-4 w-4 mr-1.5" />
                        {showManual ? 'Hide Advanced Console' : 'Advanced Identity Override'}
                    </button>

                    {showManual && (
                        <div className="mt-4 p-5 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-top-2 duration-300">
                            <form onSubmit={handleManualLogin} className="space-y-4">
                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Tenant ID</label>
                                        <input 
                                            type="text" 
                                            value={formData.tenantId}
                                            onChange={(e) => setFormData({...formData, tenantId: e.target.value})}
                                            className="block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Company ID</label>
                                        <input 
                                            type="text" 
                                            value={formData.companyId}
                                            onChange={(e) => setFormData({...formData, companyId: e.target.value})}
                                            className="block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Person ID</label>
                                        <input 
                                            type="text" 
                                            value={formData.personId}
                                            onChange={(e) => setFormData({...formData, personId: e.target.value})}
                                            className="block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="w-full py-2 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-900 transition-colors">
                                    Apply Mock Identity
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
          )}
          
          <div className="mt-6 flex items-center justify-center space-x-2 text-[10px] text-slate-400">
            <ShieldCheckIcon className="h-4 w-4 text-emerald-500" />
            <span>Development Mode Active &bull; No Production Data Involved</span>
          </div>
        </div>
      </div>
    </div>
  );
}
