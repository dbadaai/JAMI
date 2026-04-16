'use client';

import React, { useState, useEffect, useRef } from 'react';
import { jamiFetch } from '@/lib/api';
import { ChevronUpDownIcon, MagnifyingGlassIcon, CheckIcon } from '@heroicons/react/24/outline';

interface Entity {
  id: string;
  name?: string;
  fullName?: string;
  title?: string;
  [key: string]: any;
}

interface EntitySelectorProps {
  label: string;
  endpoint: string;
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  required?: boolean;
  displayField?: 'name' | 'fullName' | 'title';
  subField?: string;
}

export default function EntitySelector({ 
  label, 
  endpoint, 
  value, 
  onChange, 
  placeholder = "Select item...",
  required = false,
  displayField = 'name',
  subField
}: EntitySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && entities.length === 0) {
      loadEntities();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadEntities = async () => {
    setLoading(true);
    try {
      const data = await jamiFetch<Entity[]>(endpoint);
      if (Array.isArray(data)) {
        setEntities(data);
      }
    } catch (err) {
      console.error('Failed to load selector entities', err);
    } finally {
      setLoading(false);
    }
  };

  const getEntityLabel = (entity: Entity) => {
    return entity[displayField] || entity.fullName || entity.title || entity.name || entity.id;
  };

  const selectedEntity = entities.find(e => e.id === value);
  const filteredEntities = entities.filter(e => 
    getEntityLabel(e).toLowerCase().includes(search.toLowerCase()) ||
    (subField && e[subField]?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">{label}{required && ' *'}</label>
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-full cursor-pointer rounded-xl bg-white py-2.5 pl-4 pr-10 text-left border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all sm:text-sm"
      >
        <span className={`block truncate ${!selectedEntity ? 'text-slate-400' : 'text-slate-900 font-semibold'}`}>
          {selectedEntity ? getEntityLabel(selectedEntity) : placeholder}
        </span>
        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
          <ChevronUpDownIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
        </span>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-2xl bg-white py-1 text-base shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm transition-all animate-in fade-in zoom-in duration-100">
          <div className="sticky top-0 bg-white px-3 py-2 border-b border-slate-50">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
                <MagnifyingGlassIcon className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                className="block w-full rounded-lg border-slate-100 bg-slate-50 pl-8 pr-3 py-2 text-xs focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Type to search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
            </div>
          </div>
          
          <ul className="py-1">
            {loading ? (
                <li className="px-4 py-3 text-center text-xs text-slate-400 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-indigo-600 mr-2"></div>
                    Loading...
                </li>
            ) : filteredEntities.length === 0 ? (
                <li className="px-4 py-3 text-center text-xs text-slate-400 italic">No matches found</li>
            ) : (
                filteredEntities.map((entity) => (
                    <li
                        key={entity.id}
                        className={`relative cursor-pointer select-none py-2.5 pl-4 pr-9 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors ${value === entity.id ? 'bg-indigo-50 text-indigo-700 font-bold' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange(entity.id);
                            setIsOpen(false);
                            setSearch('');
                        }}
                    >
                        <span className="block truncate">{getEntityLabel(entity)}</span>
                        {subField && entity[subField] && (
                            <span className="block truncate text-[10px] text-slate-400 font-normal uppercase tracking-wider">{entity[subField]}</span>
                        )}
                        {value === entity.id && (
                            <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                                <CheckIcon className="h-4 w-4" aria-hidden="true" />
                            </span>
                        )}
                    </li>
                ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
