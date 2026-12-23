'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDocuments } from '@/services/documentApi';

let _cachedDocs = null;
let _cacheTimestamp = 0;
let _loading = false;
let _pendingCallbacks = [];
const CACHE_TTL_MS = 30_000;
const FOCUS_COOLDOWN_MS = 60_000;

const subscribers = new Set();

function notifyAll(docs) {
  subscribers.forEach(fn => fn(docs));
}

async function getCachedDocuments(force = false) {
  const now = Date.now();

  if (!force && _cachedDocs && (now - _cacheTimestamp) < CACHE_TTL_MS) {
    return _cachedDocs;
  }

  if (_loading) {
    return new Promise((resolve) => {
      _pendingCallbacks.push(resolve);
    });
  }

  _loading = true;
  try {
    const docs = await fetchDocuments();
    _cachedDocs = docs;
    _cacheTimestamp = Date.now();
    _pendingCallbacks.forEach(cb => cb(docs));
    _pendingCallbacks = [];
    notifyAll(docs);
    return docs;
  } catch (err) {
    console.error('[useDocuments] fetch error:', err);
    const fallback = _cachedDocs || [];
    _pendingCallbacks.forEach(cb => cb(fallback));
    _pendingCallbacks = [];
    notifyAll(fallback);
    return fallback;
  } finally {
    _loading = false;
  }
}

export function notifyDocumentsChanged() {
  getCachedDocuments(true);
}

export function useDocuments() {
  const [docs, setDocs] = useState(_cachedDocs || []);
  const [loading, setLoading] = useState(!_cachedDocs);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);
  const lastFocusFetch = useRef(0);

  const applyDocs = useCallback((newDocs) => {
    if (!mountedRef.current) return;
    setDocs(newDocs);
    setLoading(false);
    setError(null);
  }, []);

  const load = useCallback(async (force = false) => {
    try {
      const data = await getCachedDocuments(force);
      applyDocs(data);
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message);
        setLoading(false);
      }
    }
  }, [applyDocs]);

  useEffect(() => {
    mountedRef.current = true;

    const onUpdate = (docs) => applyDocs(docs);
    subscribers.add(onUpdate);

    if (_cachedDocs) {
      if (Date.now() - _cacheTimestamp > CACHE_TTL_MS) {
        load();
      }
    } else {
      load();
    }

    const handleFocus = () => {
      const now = Date.now();
      if (now - lastFocusFetch.current > FOCUS_COOLDOWN_MS) {
        lastFocusFetch.current = now;
        load(true);
      }
    };

    window.addEventListener('focus', handleFocus, { passive: true });

    return () => {
      mountedRef.current = false;
      subscribers.delete(onUpdate);
      window.removeEventListener('focus', handleFocus);
    };
  }, [load, applyDocs]);

  const refresh = useCallback(() => load(true), [load]);

  return { docs, loading, error, refresh };
}

