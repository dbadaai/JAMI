'use client';

import React, { useState, useEffect } from 'react';
import { jamiFetch } from '@/lib/api';

interface Comment {
  id: string;
  commentText: string;
  createdAt: string;
  createdBy: { fullName: string; primaryEmail: string } | null;
}

interface CommentsPanelProps {
  moduleCode: string;
  recordId: string;
}

export default function CommentsPanel({ moduleCode, recordId }: CommentsPanelProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [moduleCode, recordId]);

  const fetchComments = async () => {
    try {
      const data = await jamiFetch<any>('comments', {
        params: { moduleCode, recordId, take: 50 },
      });
      setComments(data.items || []);
    } catch (e) {
      console.error('Failed to load comments:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await jamiFetch<any>('comments', {
        method: 'POST',
        body: JSON.stringify({
          moduleCode,
          recordId,
          commentText: newComment,
        })
      });
      setNewComment('');
      fetchComments();
    } catch (e) {
      alert('Failed to post comment.');
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="animate-pulse h-20 bg-gray-100 rounded"></div>;

  return (
    <div className="bg-white shadow sm:rounded-lg ring-1 ring-black/5 p-6">
      <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Comments</h3>
      
      <div className="space-y-6 mb-6 max-h-96 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No comments yet.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="flex space-x-3">
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">{c.createdBy?.fullName || 'Unknown User'}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(c.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{c.commentText}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-x-4">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="min-w-0 flex-auto rounded-md border-0 px-3 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
          disabled={submitting}
        />
        <button
          type="submit"
          disabled={submitting || !newComment.trim()}
          className="flex-none rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:bg-gray-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </form>
    </div>
  );
}
