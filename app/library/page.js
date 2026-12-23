'use client';

import Icon from '@/components/Icon';
import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navigation from '@/components/Navigation';
import BookCard from '@/components/BookCard';
import SearchBar from '@/components/SearchBar';
import { useDocuments } from '@/hooks/useDocuments';

function LibraryContent() {
  const searchParams = useSearchParams();
  const { docs, loading } = useDocuments();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'Tümü');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  const filteredDocs = useMemo(() => {
    let result = [...docs];

    // Kategoriye göre filtrele
    if (activeCategory !== 'Tümü') {
      result = result.filter(d => {
        const catName = d.category?.name || d.category || 'Genel';
        return catName === activeCategory;
      });
    }

    // Arama terimine göre filtrele
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(d => {
        const authorText = d.researchers && d.researchers.length > 0
          ? d.researchers.map(r => r.name).join(', ')
          : (d.author || '');

        const keywordsText = d.keywords && d.keywords.length > 0
          ? d.keywords.map(k => k.name).join(' ')
          : (d.tags?.join(' ') || '');

        const categoryName = d.category?.name || d.category || '';
        const publisherName = d.publisher?.name || '';
        const journalName = d.journal?.name || '';

        return (
          d.title?.toLowerCase().includes(q) ||
          d.subtitle?.toLowerCase().includes(q) ||
          authorText.toLowerCase().includes(q) ||
          d.abstract?.toLowerCase().includes(q) ||
          d.description?.toLowerCase().includes(q) ||
          keywordsText.toLowerCase().includes(q) ||
          categoryName.toLowerCase().includes(q) ||
          publisherName.toLowerCase().includes(q) ||
          journalName.toLowerCase().includes(q)
        );
      });
    }

    // Sıralama kriterleri
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.uploadedAt || b.createdAt) - new Date(a.uploadedAt || a.createdAt));
        break;
      case 'popular':
        result.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case 'az':
        result.sort((a, b) => a.title.localeCompare(b.title, 'tr'));
        break;
    }

    return result;
  }, [docs, activeCategory, searchQuery, sortBy]);

  const totalPages = Math.ceil(filteredDocs.length / ITEMS_PER_PAGE);
  const paginatedDocs = filteredDocs.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  
  // Kategorileri dinamik çıkar
  const categories = useMemo(() => {
    const activeCats = new Set();
    docs.forEach(d => {
      const catName = d.category?.name || d.category || 'Genel';
      activeCats.add(catName);
    });
    return ['Tümü', ...Array.from(activeCats)];
  }, [docs]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setPage(1);
  };

  return (
    <>
      <Navigation />
      <main style={{ minHeight: '100vh' }}>
        <div className="page-hero" style={{
          padding: '112px 0 40px',
        }}>
          <div className="container">
            <h1 style={{ fontSize: '2.5rem', fontWeight: 600, marginBottom: '8px' }}>
              Kütüphane
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              {filteredDocs.length} akademik yayın bulunuyor
            </p>
            <SearchBar docs={docs} onSearch={(q) => { setSearchQuery(q); setPage(1); }} />
          </div>
        </div>

        <div className="container section">
          <div className="list-toolbar">
            <div className="filter-bar" style={{ margin: 0, flex: 1 }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                  id={`filter-${cat.toLowerCase().replace(/\s/g, '-')}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="form-select"
              aria-label="Sıralama"
              id="sort-select"
            >
              <option value="newest">En Yeni</option>
              <option value="popular">En Çok Okunan</option>
              <option value="az">A-Z</option>
            </select>
          </div>

          {loading ? (
            <div className="book-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton skeleton-cover" />
                  <div className="skeleton skeleton-line" style={{ width: '40%', height: '10px' }} />
                  <div className="skeleton skeleton-line" />
                  <div className="skeleton skeleton-line skeleton-line-short" />
                </div>
              ))}
            </div>
          ) : paginatedDocs.length > 0 ? (
            <div className="book-grid animate-fade-in">
              {paginatedDocs.map((doc, i) => (
                <BookCard key={doc.id} doc={doc} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon"><Icon name="search" /></div>
              <h3 className="empty-state-title">Sonuç Bulunamadı</h3>
              <p>Farklı anahtar kelimeler veya kategori deneyin.</p>
              <button
                className="btn btn-secondary"
                onClick={() => { setSearchQuery(''); setActiveCategory('Tümü'); }}
                style={{ marginTop: '16px' }}
              >
                Filtreleri Temizle
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '48px' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                id="prev-page-btn"
              >
                <Icon name="arrow-left" /> Önceki
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setPage(p)}
                  id={`page-${p}-btn`}
                >
                  {p}
                </button>
              ))}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                id="next-page-btn"
              >
                Sonraki <Icon name="arrow-right" />
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className="loading-spinner" />
      </div>
    }>
      <LibraryContent />
    </Suspense>
  );
}
