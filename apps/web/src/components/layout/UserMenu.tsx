'use client';

import { useState, useEffect } from 'react';
import { 
  ArrowRightOnRectangleIcon, 
  ArrowsRightLeftIcon,
} from '@heroicons/react/24/outline';
import { jamiFetch } from '@/lib/api';

interface UserContext {
    status: string;
    displayName: string;
    context: {
        tenantId: string;
        companyId: string;
        personId: string;
    } | null;
}

export default function UserMenu() {
    const [context, setContext] = useState<UserContext | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContext = async () => {
            try {
                const data = await jamiFetch<UserContext>('auth/me');
                setContext(data);
            } catch (err) {
                console.error('Failed to fetch auth context', err);
            } finally {
                setLoading(false);
            }
        };
        fetchContext();
    }, []);

    const logout = () => {
        document.cookie = 'jami-dev-context=; path=/; max-age=0; samesite=lax';
        window.location.href = '/login';
    };

    if (loading) return (
        <div className="h-8 w-32 animate-pulse bg-slate-100 rounded-lg"></div>
    );

    if (!context?.context) {
        return (
            <a href="/login" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
                Sign In
            </a>
        );
    }

    const initials = context.displayName
        ?.split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || '??';

    return (
        <div className="flex items-center gap-3">
            {/* User Info */}
            <div className="hidden md:flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-black shadow-lg shadow-indigo-200">
                    {initials}
                </div>
                <div className="flex flex-col items-start">
                    <p className="text-xs font-black text-slate-900 leading-none">{context.displayName}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Signed In</p>
                </div>
            </div>
            
            <div className="h-7 w-px bg-slate-200 hidden sm:block"></div>

            <div className="flex items-center gap-1">
                <button 
                    onClick={() => window.location.href = '/login'}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    title="Change Account"
                >
                    <ArrowsRightLeftIcon className="h-4 w-4" />
                </button>
                
                <button 
                    onClick={logout}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    title="Sign Out"
                >
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

