'use client';

import { useState, useSyncExternalStore, useCallback } from 'react';

function subscribe(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('document:liked', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('document:liked', callback);
  };
}

export default function LikeButton({ docId, initialLikes }) {
  const [likes, setLikes] = useState(initialLikes || 0);
  const [isLiking, setIsLiking] = useState(false);

  const getSnapshot = useCallback(() => {
    if (typeof window === 'undefined') return false;
    try {
      const likedDocs = JSON.parse(localStorage.getItem('liked_documents') || '{}');
      return Boolean(likedDocs[docId]);
    } catch {
      return false;
    }
  }, [docId]);

  const getServerSnapshot = useCallback(() => false, []);

  const hasLiked = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleLike = async () => {
    if (hasLiked || isLiking) return;
    setIsLiking(true);

    try {
      const res = await fetch(`/api/documents/${docId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        const json = await res.json();
        const payload = json?.data ?? json;
        setLikes(payload.likes ?? (likes + 1));

        // Save to localStorage
        const likedDocs = JSON.parse(localStorage.getItem('liked_documents') || '{}');
        likedDocs[docId] = true;
        localStorage.setItem('liked_documents', JSON.stringify(likedDocs));
        
        // Dispatch custom event to notify other components (like BookCard if needed)
        window.dispatchEvent(new CustomEvent('document:liked', { detail: { docId, likes: payload.likes } }));
      }
    } catch (err) {
      console.error('Like failed:', err);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={hasLiked || isLiking}
      className={`flex items-center justify-center gap-1.5 px-4 py-2.5 w-full rounded-xl border text-sm font-semibold transition-all duration-300 outline-none
        ${
          hasLiked
            ? 'bg-red-500/10 border-red-500/30 text-red-300 shadow-sm cursor-default'
            : 'bg-panel border-line text-ink-soft hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 active:scale-95 cursor-pointer'
        }
      `}
      title={hasLiked ? 'Beğenildi' : 'Beğen'}
    >
      <svg
        className={`w-4 h-4 transition-transform duration-300 ${hasLiked ? 'scale-110 fill-red-500 stroke-red-500' : 'stroke-current fill-none'}`}
        viewBox="0 0 24 24"
        strokeWidth="2.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span>{likes.toLocaleString('tr-TR')}</span>
    </button>
  );
}
