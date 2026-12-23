'use client';

import Icon from '@/components/Icon';
import { useMemo } from 'react';
import Link from 'next/link';
import BookCover from '@/components/BookCover';
import Navigation from '@/components/Navigation';
import BookCard from '@/components/BookCard';
import SearchBar from '@/components/SearchBar';
import { useDocuments } from '@/hooks/useDocuments';

const FEATURES = [
  { icon: 'library', title: 'Raf Düzeni', desc: 'Kategori, yazar ve etiketlere göre düzenli.' },
  { icon: 'search', title: 'Akıllı Keşif', desc: 'Aradığınız esere saniyeler içinde ulaşın.' },
  { icon: 'star', title: 'Öne Çıkanlar', desc: 'En çok okunan kitapları hızlıca görün.' },
  { icon: 'book-open', title: 'Hızlı Okuma', desc: 'Temiz okuma ekranında rahatça ilerleyin.' },
];

export default function HomePage() {
  const { docs, loading } = useDocuments();

  const featuredDocs = useMemo(() => docs.slice(0, 8), [docs]);
  const topDocs = useMemo(() => [...docs].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3), [docs]);
  const stats = useMemo(() => ({
    total: docs.length,
    views: docs.reduce((sum, d) => sum + (d.views || 0), 0),
    categories: new Set(docs.map(d => d.category)).size,
  }), [docs]);

  return (
    <>
      <Navigation />

      <main>
      <section className="hero">
        <div className="container hero-content">
          <div>
            <p className="eyebrow">Dijital Akademik Doküman Arşivi</p>
            <h1 className="hero-title">
              Bilgiye Açılan <span className="text-gilt">Tek Kapı</span>
            </h1>
            <p className="hero-subtitle">
              Akademik yayınlardan popüler eserlere uzanan koleksiyonu keşfedin, okuyun ve sevdiğiniz eserlere hızla ulaşın.
            </p>
            <SearchBar docs={docs} large />
            <div className="hero-actions">
              <Link href="/library" className="btn btn-primary" id="explore-library-btn">
                Kütüphaneyi Keşfet <Icon name="arrow-right" />
              </Link>
              <Link href="/researchers" className="hero-link">
                <span className="circle-icon"><Icon name="users" /></span> Araştırmacılar
              </Link>
            </div>
          </div>

          {topDocs[0] && (
            <Link href={`/document/${topDocs[0].id}`} className="hero-book">
              <BookCover doc={topDocs[0]} />
              <span className="sr-only">{topDocs[0].title} kitabını aç</span>
            </Link>
          )}
        </div>
      </section>

      <div className="container">
        <div className="feature-strip">
          {FEATURES.map(f => (
            <div key={f.title} className="feature">
              <Icon name={f.icon} />
              <div>
                <h2>{f.title}</h2>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {!loading && docs.length === 0 ? (
        <section className="section">
          <div className="container empty-state">
            <div className="empty-state-icon"><Icon name="inbox" /></div>
            <h2 className="empty-state-title">Henüz Kitap Yok</h2>
            <p>Admin panelinden ilk kitabı ekleyin.</p>
            <Link href="/admin/login" className="btn btn-primary" style={{ marginTop: '16px' }}>
              Yönetici Girişi
            </Link>
          </div>
        </section>
      ) : (
        <section className="section">
          <div className="container bestsellers">
            <div className="bestsellers-art" aria-hidden="true" />
            <div>
              <p className="eyebrow">Popüler</p>
              <h2>En Çok <span className="text-gilt">Okunanlar</span></h2>
              <p>Okurların en çok ilgi gösterdiği eserlere göz atın.</p>
              <Link href="/library" className="btn btn-primary" id="view-all-btn" style={{ marginTop: '1.5rem' }}>
                Tümünü Gör <Icon name="arrow-right" />
              </Link>
              <dl className="stats">
                <div><dt>Kitap</dt><dd>{stats.total}</dd></div>
                <div><dt>Okuma</dt><dd>{stats.views.toLocaleString('tr-TR')}</dd></div>
                <div><dt>Kategori</dt><dd>{stats.categories}</dd></div>
              </dl>
            </div>
            <div className="rank-list">
              {topDocs.map(doc => (
                <Link key={doc.id} href={`/document/${doc.id}`} className="rank-item">
                  <BookCover doc={doc} size="sm" />
                  <div className="rank-text">
                    <h3>{doc.title}</h3>
                    <p>{doc.author}</p>
                    <small><Icon name="eye" /> {(doc.views || 0).toLocaleString('tr-TR')} okuma</small>
                  </div>
                  <span className="circle-icon"><Icon name="arrow-right" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Üç kitaba kadar hepsi yukarıdaki listede görünür */}
      {featuredDocs.length > 3 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Yeni Eklenen Kitaplar</h2>
            </div>
            <div className="book-grid animate-fade-in">
              {featuredDocs.map((doc, i) => (
                <BookCard key={doc.id} doc={doc} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band">
            <Icon name="book-open" />
            <div>
              <h2>Okumaya Başlayın</h2>
              <p>Favori kitaplarınızı bulun, istediğiniz yerden okuyun.</p>
            </div>
            <Link href="/search" className="btn btn-light" id="search-page-btn">
              Arama Yap <Icon name="arrow-right" />
            </Link>
          </div>
        </div>
      </section>

      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="flex items-center justify-center w-7 h-7 rounded-full overflow-hidden shadow-sm border border-line">
              <img src="/logo-small.svg" width="28" height="28" alt="Açık Raf Logo" className="w-full h-full object-cover" />
            </span>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Açık Raf</span>
          </div>
          <p className="footer-text">© 2026 Açık Raf · Dijital Akademik Doküman Arşivi</p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Link href="/library" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>Kütüphane</Link>
            <Link href="/search" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>Arama</Link>
            <Link href="/admin/login" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>Yönetici</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
