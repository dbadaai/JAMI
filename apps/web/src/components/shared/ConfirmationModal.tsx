'use client';

import React, { useEffect } from 'react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  requiresVerificationText?: string;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = false,
  requiresVerificationText
}: ConfirmationModalProps) {
  const [verificationInput, setVerificationInput] = React.useState('');

  // Reset verification input when modal closes
  useEffect(() => {
    if (!isOpen) setVerificationInput('');
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const canConfirm = !requiresVerificationText || verificationInput === requiresVerificationText;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative transform overflow-hidden rounded-3xl bg-white px-6 pb-6 pt-5 text-left shadow-2xl transition-all w-full max-w-lg sm:p-8 border border-slate-100">
          
          {/* Close button */}
          <div className="absolute right-0 top-0 pr-5 pt-5">
            <button
              type="button"
              className="rounded-full bg-slate-50 p-2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Content */}
          <div className="flex items-start gap-4">
            <div className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl ${isDestructive ? 'bg-rose-50' : 'bg-indigo-50'}`}>
              <ExclamationTriangleIcon className={`h-7 w-7 ${isDestructive ? 'text-rose-600' : 'text-indigo-600'}`} aria-hidden="true" />
            </div>
            <div className="mt-1 flex-1 min-w-0">
              <h3 className="text-xl font-bold leading-6 text-slate-900">
                {title}
              </h3>
              <div className="mt-2">
                <p className="text-sm font-semibold text-slate-500 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          </div>

          {/* Verification input */}
          {requiresVerificationText && (
            <div className="mt-6 p-5 bg-slate-50 rounded-2xl border border-slate-100">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                Type <span className={`font-mono ${isDestructive ? 'text-rose-600' : 'text-indigo-600'}`}>"{requiresVerificationText}"</span> to confirm
              </label>
              <input
                type="text"
                className="block w-full rounded-xl border-slate-200 py-3 px-4 text-sm font-bold text-slate-900 focus:ring-rose-500 focus:border-rose-500 transition-all placeholder:text-slate-300 bg-white"
                placeholder="Type to confirm..."
                value={verificationInput}
                onChange={(e) => setVerificationInput(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="inline-flex w-full justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 hover:bg-slate-50 sm:w-auto transition-all"
              onClick={onClose}
            >
              {cancelText}
            </button>
            <button
              type="button"
              disabled={!canConfirm}
              className={`inline-flex w-full justify-center rounded-xl px-10 py-3.5 text-sm font-bold text-white shadow-lg transition-all sm:w-auto disabled:opacity-30 disabled:cursor-not-allowed ${isDestructive ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-100' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-100'}`}
              onClick={() => {
                onConfirm();
                setVerificationInput('');
              }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
