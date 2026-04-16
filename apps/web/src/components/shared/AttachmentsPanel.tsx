'use client';

import React, { useState, useEffect } from 'react';
import { jamiFetch } from '@/lib/api';
import { PaperClipIcon } from '@heroicons/react/24/outline';

interface Attachment {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

interface AttachmentsPanelProps {
  moduleCode: string;
  recordId: string;
}

export default function AttachmentsPanel({ moduleCode, recordId }: AttachmentsPanelProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttachments();
  }, [moduleCode, recordId]);

  const fetchAttachments = async () => {
    try {
      const data = await jamiFetch<any>('attachments', {
        params: { moduleCode, recordId, take: 50 },
      });
      setAttachments(data.items || []);
    } catch (e) {
      console.error('Failed to load attachments:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="animate-pulse h-20 bg-gray-100 rounded"></div>;

  return (
    <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-semibold leading-6 text-gray-900">Attachments</h3>
        {/* Upload gap documented: Upload flow MVP requires multipart handling, so it is hidden and marked read-only */}
        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded ring-1 ring-gray-200">Read-only (Preview)</span>
      </div>

      <div className="space-y-4 max-h-64 overflow-y-auto w-full">
        {attachments.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No attachments.</p>
        ) : (
          <ul role="list" className="divide-y divide-gray-100 rounded-md border border-gray-200">
            {attachments.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 pl-3 pr-4 text-sm leading-6">
                <div className="flex w-0 flex-1 items-center">
                  <PaperClipIcon className="h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                  <div className="ml-4 flex min-w-0 flex-1 gap-2">
                    <span className="truncate font-medium">{item.fileName}</span>
                    <span className="flex-shrink-0 text-gray-400">{(item.fileSize / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
