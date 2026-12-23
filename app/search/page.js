'use client';

import Icon from '@/components/Icon';
import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import BookCard from '@/components/BookCard';
import SearchBar from '@/components/SearchBar';
import { useDocuments } from '@/hooks/useDocuments';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const { docs: allDocs, loading: docsLoading } = useDocuments();

  const hasQuery = query.trim().length > 0;

  // Fuse.js yalnızca arama yapılınca yüklenir
  const [Fuse, setFuse] = useState(null);
  useEffect(() => {
    if (!hasQuery || Fuse) return;
    let active = true;
    import('fuse.js').then(m => { if (active) setFuse(() => m.default); });
    return () => { active = false; };
  }, [hasQuery, Fuse]);

  const fuse = useMemo(() => Fuse && new Fuse(allDocs, {
    keys: [
      { name: 'title', weight: 0.35 },
      { name: 'subtitle', weight: 0.15 },
      { name: 'author', weight: 0.2 },
      { name: 'researchers.name', weight: 0.2 }, // Yeni model araştırmacı isimleri
      { name: 'abstract', weight: 0.15 },       // Yeni model özet metni
      { name: 'description', weight: 0.1 },
      { name: 'keywords.name', weight: 0.1 },   // Yeni model anahtar kelimeler
      { name: 'tags', weight: 0.05 },
      { name: 'category.name', weight: 0.05 },  // Yeni model kategori adı
      { name: 'publisher.name', weight: 0.05 }, // Yeni model yayıncı adı
      { name: 'journal.name', weight: 0.05 },   // Yeni model dergi adı
    ],
    threshold: 0.4,
  }), [Fuse, allDocs]);

  const results = useMemo(() => {
    if (!fuse || !query.trim()) return [];
    return fuse.search(query).map(r => r.item);
  }, [query, fuse]);

  const searching = hasQuery && (!fuse || docsLoading);
  const hasResults = results.length > 0;

  return (
    <>
      <Navigation />
      <main style={{ minHeight: '100vh' }}>
        <div className="page-hero" style={{
          padding: '124px 0 48px',
          textAlign: 'center',
        }}>
          <div className="container">
            <h1 style={{ fontSize: '2.5rem', fontWeight: 600, marginBottom: '8px' }}>
              Arama
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
              Koleksiyonumuzda makale, tez, yazar veya yayıncı arayın
            </p>
            <SearchBar
              docs={allDocs}
              initialValue={query}
              onSearch={setQuery}
              large
            />
          </div>
        </div>

        <div className="container" style={{ paddingTop: '48px', paddingBottom: '48px' }}>
          {hasQuery && (
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {searching ? 'Aranıyor...' : (
                  hasResults
                    ? <><span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{results.length}</span> sonuç bulundu: <em>{query}</em></>
                    : <>{query} için sonuç bulunamadı</>
                )}
              </p>
              {hasResults && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setQuery('')}
                  id="clear-search-btn"
                >
                  <Icon name="x" /> Temizle
                </button>
              )}
            </div>
          )}

          {hasQuery && hasResults && (
            <div className="book-grid animate-fade-in">
              {results.map((doc, i) => (
                <BookCard key={doc.id} doc={doc} index={i} />
              ))}
            </div>
          )}

          {hasQuery && !hasResults && !searching && (
            <div className="empty-state">
              <div className="empty-state-icon"><Icon name="search" /></div>
              <h3 className="empty-state-title">Sonuç Bulunamadı</h3>
              <p>“{query}” araması için eşleşme bulunamadı.</p>
              <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>
                Farklı anahtar kelimeler deneyebilir veya kütüphaneye göz atabilirsiniz.
              </p>
              <Link href="/library" className="btn btn-primary" style={{ marginTop: '20px' }}>
                Kütüphaneye Git
              </Link>
            </div>
          )}

          {!hasQuery && (
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '24px', color: 'var(--text-secondary)' }}>
                Popüler Konular
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '48px' }}>
                {['Mühendislik', 'Sosyal Bilimler', 'Tıp', 'Felsefe', 'Yapay Zekâ', 'Edebiyat', 'Tarih', 'Ekonomi'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setQuery(cat)}
                    className="filter-chip"
                    id={`search-cat-${cat.toLowerCase()}`}
                    style={{ fontSize: '0.9rem', padding: '8px 20px' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '24px', color: 'var(--text-secondary)' }}>
                Son Eklenen Akademik Yayınlar
              </h2>
              <div className="book-grid">
                {allDocs.slice(0, 6).map((doc, i) => (
                  <BookCard key={doc.id} doc={doc} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="loading-spinner" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
