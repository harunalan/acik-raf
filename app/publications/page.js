'use client';

import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';

const SORT_OPTIONS = [
  { value: 'newest', label: 'En Yeni' },
  { value: 'popular', label: 'En Çok Okunan' },
  { value: 'downloads', label: 'En Çok İndirilen' },
  { value: 'liked', label: 'En Beğenilen' },
];

function PublicationCard({ pub }) {
  const authors = pub.researchers?.map(r => r.title ? `${r.title} ${r.name}` : r.name).join(', ') || 'Belirtilmemiş';
  const year = new Date(pub.publishDate).getFullYear();

  return (
    <Link
      href={`/document/${pub.id}`}
      className="group bg-panel rounded-2xl border border-line p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-4 no-underline"
    >
      <div className="flex items-start gap-4">
        <BookCover doc={pub} size="sm" className="w-12" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            {pub.category?.name && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-gold bg-gold/10 px-2 py-0.5 rounded-full">
                {pub.category.name}
              </span>
            )}
            <span className="text-[10px] text-ink-mute">{pub.type} · {year}</span>
          </div>
          <h2 className="text-sm font-bold text-ink group-hover:text-gold transition-colors line-clamp-2 leading-snug">
            {pub.title}
          </h2>
        </div>
      </div>

      {pub.abstract && (
        <p className="text-xs text-ink-soft line-clamp-2 leading-relaxed">{pub.abstract}</p>
      )}

      <div className="flex items-center justify-between text-xs text-ink-mute pt-2 border-t border-line">
        <span className="truncate max-w-[60%]"><Icon name="user" /> {authors}</span>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span><Icon name="eye" /> {pub.views || 0}</span>
          <span><Icon name="download" /> {pub.downloads || 0}</span>
          <span><Icon name="heart" /> {pub.likes || 0}</span>
        </div>
      </div>
    </Link>
  );
}

export default function PublicationsPage() {
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 12;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams({ sort, page, limit });
    if (debouncedSearch) params.set('q', debouncedSearch);

    fetch(`/api/publications?${params}`)
      .then(r => r.json())
      .then(data => {
        if (!ignore) {
          setPublications(data.data?.publications || []);
          setTotal(data.data?.pagination?.total || 0);
          setTotalPages(data.data?.pagination?.totalPages || 1);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, sort, page]);

  return (
    <>
      <Navigation />

      {/* Hero */}
      <section className="page-hero pt-28 pb-12 border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block px-3 py-1 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest rounded-full mb-4">
              Akademik Arşiv
            </span>
            <h1 className="text-4xl sm:text-5xl font-serif font-bold text-ink leading-tight mb-4">
              Yayımlar
            </h1>
            <p className="text-lg text-ink-soft">
              Makaleler, tezler ve araştırma raporlarından oluşan kapsamlı akademik arşivimizi keşfedin.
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
              aria-label="Yayınlarda ara"
              placeholder="Başlık, özet veya anahtar kelime ara..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-line bg-panel shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-all"
            />
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <p className="text-sm text-ink-mute">
            {loading ? 'Yükleniyor...' : `${total} yayın`}
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="hidden sm:inline text-xs text-ink-mute font-medium">Sırala:</span>
            <div className="grid grid-cols-2 sm:flex w-full sm:w-auto bg-panel border border-line rounded-xl overflow-hidden">
              {SORT_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => { setSort(opt.value); setPage(1); setLoading(true); }}
                  className={`px-3 py-2.5 text-xs font-medium transition-colors ${
                    sort === opt.value
                      ? 'bg-gold text-night'
                      : 'text-ink-soft hover:bg-raised'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="bg-panel rounded-2xl border border-line p-5 animate-pulse">
                <div className="flex gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-raised flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-raised rounded w-1/3" />
                    <div className="h-4 bg-raised rounded w-5/6" />
                    <div className="h-3 bg-raised rounded w-2/3" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-raised rounded" />
                  <div className="h-3 bg-raised rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : publications.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4"><Icon name="inbox" /></div>
            <h3 className="text-xl font-semibold text-ink mb-2">Yayın Bulunamadı</h3>
            <p className="text-ink-mute text-sm">Farklı anahtar kelimeler deneyebilirsiniz.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {publications.map(pub => (
                <PublicationCard key={pub.id} pub={pub} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => { setPage(p => Math.max(1, p - 1)); setLoading(true); }}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl border border-line text-sm font-medium text-ink-soft hover:bg-raised disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Icon name="arrow-left" /> Önceki
                </button>
                <span className="text-sm text-ink-soft font-medium px-4">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => { setPage(p => Math.min(totalPages, p + 1)); setLoading(true); }}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-xl border border-line text-sm font-medium text-ink-soft hover:bg-raised disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Sonraki <Icon name="arrow-right" />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
