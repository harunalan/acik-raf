'use client';

import Icon from '@/components/Icon';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';

// Fallback avatar initials
function Avatar({ name, photo, size = 'lg' }) {
  const getInitials = (n) => {
    if (!n) return '?';
    const parts = n.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };
  const initials = getInitials(name);
  const sizeClass = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-14 h-14 text-lg';
  
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className={`${sizeClass} rounded-full object-cover border-2 border-line shadow-md`}
      />
    );
  }
  
  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center text-night font-bold border-2 border-line shadow-md`}>
      {initials}
    </div>
  );
}

function ResearcherCard({ researcher }) {
  return (
    <Link
      href={`/researchers/${researcher.slug}`}
      className="group bg-panel rounded-2xl border border-line p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col gap-4 no-underline"
    >
      <div className="flex items-start gap-4">
        <Avatar name={researcher.name} photo={researcher.photo} />
        <div className="flex-1 min-w-0">
          {researcher.title && (
            <span className="text-xs font-semibold text-gold uppercase tracking-wider">
              {researcher.title}
            </span>
          )}
          <h2 className="text-base font-bold text-ink mt-0.5 group-hover:text-gold transition-colors leading-snug">
            {researcher.name}
          </h2>
          {(researcher.institution?.name || researcher.department) && (
            <p className="text-sm text-ink-soft mt-1 truncate">
              {researcher.department && `${researcher.department} · `}
              {researcher.institution?.name}
            </p>
          )}
        </div>
      </div>

      {researcher.expertise && (
        <p className="text-sm text-ink-soft leading-relaxed line-clamp-2">
          {researcher.expertise}
        </p>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-line">
        <span className="flex items-center gap-1.5 text-xs text-ink-mute font-medium">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          {researcher._count?.documents || 0} yayın
        </span>
        <span className="text-xs font-medium text-gold group-hover:underline">
          Profili Gör <Icon name="arrow-right" />
        </span>
      </div>
    </Link>
  );
}

export default function ResearchersPage() {
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [total, setTotal] = useState(0);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams({ limit: '24' });
    if (debouncedSearch) params.set('q', debouncedSearch);

    fetch(`/api/researchers?${params}`)
      .then(r => r.json())
      .then(data => {
        if (!ignore) {
          setResearchers(data.data?.researchers || []);
          setTotal(data.data?.pagination?.total || 0);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);

  return (
    <>
      <Navigation />

      {/* Hero */}
      <section className="page-hero pt-28 pb-14 border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block px-3 py-1 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest rounded-full mb-4">
              Akademik Kadro
            </span>
            <h1 className="text-4xl sm:text-5xl font-serif font-bold text-ink leading-tight mb-4">
              Araştırmacılar
            </h1>
            <p className="text-lg text-ink-soft">
              Alanında uzman akademisyenlerimizi keşfedin, yayınlarını inceleyin ve iletişime geçin.
            </p>
          </div>

          {/* Search */}
          <div className="mt-8 max-w-lg mx-auto relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-mute" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" strokeWidth="2"/>
              <path d="m21 21-4.3-4.3" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setLoading(true); }}
              aria-label="Araştırmacılarda ara"
              placeholder="İsim, uzmanlık veya bölüm ara..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-line bg-panel shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all"
            />
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Stats bar */}
        {!loading && (
          <p className="text-sm text-ink-mute mb-8">
            {debouncedSearch ? `"${debouncedSearch}" için ${total} sonuç bulundu` : `Toplam ${total} araştırmacı`}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="bg-panel rounded-2xl border border-line p-6 animate-pulse">
                <div className="flex gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-raised" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 bg-raised rounded w-1/3" />
                    <div className="h-4 bg-raised rounded w-2/3" />
                    <div className="h-3 bg-raised rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-raised rounded" />
                  <div className="h-3 bg-raised rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : researchers.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4"><Icon name="flask" /></div>
            <h3 className="text-xl font-semibold text-ink mb-2">Araştırmacı Bulunamadı</h3>
            <p className="text-ink-mute text-sm">Farklı anahtar kelimeler deneyebilirsiniz.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {researchers.map(r => (
              <ResearcherCard key={r.id} researcher={r} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
