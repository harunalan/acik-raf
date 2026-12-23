'use client';

import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navigation from '@/components/Navigation';

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-panel rounded-2xl border border-line p-5 text-center shadow-sm">
      <div className="text-xl mb-1 text-gold"><Icon name={icon} /></div>
      <div className="text-2xl font-bold text-ink font-serif">{value.toLocaleString('tr-TR')}</div>
      <div className="text-xs text-ink-mute font-medium mt-0.5 uppercase tracking-wider">{label}</div>
    </div>
  );
}

function PublicationRow({ doc }) {
  return (
    <Link
      href={`/document/${doc.id}`}
      className="flex items-start gap-4 p-4 rounded-xl hover:bg-raised transition-colors group no-underline"
    >
      <BookCover doc={doc} size="sm" className="w-10" />
      <div className="flex-1 min-w-0">
        <h3 className="font-sans text-sm font-semibold text-ink group-hover:text-gold transition-colors line-clamp-2">
          {doc.title}
        </h3>
        <div className="flex items-center gap-3 mt-1.5 text-xs text-ink-mute">
          {doc.category?.name && (
            <span className="bg-raised px-2 py-0.5 rounded-full">{doc.category.name}</span>
          )}
          <span>{new Date(doc.publishDate).getFullYear()}</span>
          <span><Icon name="eye" /> {doc.views || 0}</span>
          <span><Icon name="download" /> {doc.downloads || 0}</span>
        </div>
      </div>
    </Link>
  );
}

export default function ResearcherDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/researchers/${slug}`)
      .then(r => r.json())
      .then(json => {
        if (json.error) setError(json.error);
        else setData(json.data);
      })
      .catch(() => setError('Bağlantı hatası'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <>
        <Navigation />
        <div key="loading" className="min-h-screen bg-night flex items-center justify-center pt-20">
          <div className="flex flex-col items-center gap-3 text-ink-mute">
            <div className="w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Yükleniyor…</span>
          </div>
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center">
            <div className="text-5xl mb-4"><Icon name="flask" /></div>
            <h2 className="text-xl font-semibold text-ink">Araştırmacı Bulunamadı</h2>
            <Link href="/researchers" className="mt-4 inline-block text-gold text-sm hover:underline">
              <Icon name="arrow-left" /> Araştırmacılara Dön
            </Link>
          </div>
        </div>
      </>
    );
  }

  const { researcher, stats } = data;
  const getInitials = (n) => {
    if (!n) return '?';
    const parts = n.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };
  const initials = getInitials(researcher.name);

  return (
    <>
      <Navigation />

      {/* Hero Banner */}
      <div key="profile" className="page-hero pt-24 pb-8 border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Link href="/researchers" className="inline-flex items-center gap-2 text-sm text-ink-mute hover:text-gold transition-colors mb-6">
            <Icon name="arrow-left" /> Araştırmacılar
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            {researcher.photo ? (
              <img
                src={researcher.photo}
                alt={researcher.name}
                className="w-28 h-28 rounded-2xl object-cover border-4 border-line shadow-lg flex-shrink-0"
              />
            ) : (
              <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center text-night text-4xl font-bold border-4 border-line shadow-lg flex-shrink-0">
                {initials}
              </div>
            )}

            <div className="flex-1">
              {researcher.title && (
                <span className="text-xs font-semibold text-gold uppercase tracking-widest">
                  {researcher.title}
                </span>
              )}
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink mt-1">
                {researcher.name}
              </h1>
              {(researcher.institution?.name || researcher.department) && (
                <p className="text-ink-soft mt-1">
                  {researcher.department && <span>{researcher.department}</span>}
                  {researcher.department && researcher.institution?.name && <span className="mx-2 text-ink-mute">·</span>}
                  {researcher.institution?.name && <span>{researcher.institution.name}</span>}
                </p>
              )}

              {/* Social Links */}
              <div className="flex items-center gap-3 mt-3 flex-wrap">
                {researcher.email && (
                  <a href={`mailto:${researcher.email}`} className="inline-flex items-center gap-1.5 text-xs bg-panel border border-line text-ink-soft hover:text-gold hover:border-gold px-3 py-1.5 rounded-full transition-colors no-underline">
                    <Icon name="mail" /> {researcher.email}
                  </a>
                )}
                {researcher.googleScholar && (
                  <a href={researcher.googleScholar} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs bg-panel border border-line text-ink-soft hover:text-gold hover:border-gold px-3 py-1.5 rounded-full transition-colors no-underline">
                    <Icon name="graduation" /> Google Scholar
                  </a>
                )}
                {researcher.linkedIn && (
                  <a href={researcher.linkedIn} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs bg-panel border border-line text-ink-soft hover:text-gold hover:border-gold px-3 py-1.5 rounded-full transition-colors no-underline">
                    <Icon name="briefcase" /> LinkedIn
                  </a>
                )}
                {researcher.orcid && (
                  <a href={researcher.orcid.startsWith('http') ? researcher.orcid : `https://orcid.org/${researcher.orcid}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs bg-panel border border-line text-ink-soft hover:text-gold hover:border-gold px-3 py-1.5 rounded-full transition-colors no-underline">
                    <Icon name="id" /> ORCID
                  </a>
                )}
                {researcher.researchGate && (
                  <a href={researcher.researchGate} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs bg-panel border border-line text-ink-soft hover:text-gold hover:border-gold px-3 py-1.5 rounded-full transition-colors no-underline">
                    <Icon name="flask" /> ResearchGate
                  </a>
                )}
                {researcher.website && (
                  <a href={researcher.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs bg-panel border border-line text-ink-soft hover:text-gold hover:border-gold px-3 py-1.5 rounded-full transition-colors no-underline">
                    <Icon name="globe" /> Web Sitesi
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT: Main Content */}
          <div className="lg:col-span-2 space-y-8">

            {/* Bio */}
            {researcher.biography && (
              <section>
                <h2 className="text-lg font-bold text-ink mb-3 flex items-center gap-2">
                  <span><Icon name="pencil" /></span> Biyografi
                </h2>
                <p className="text-ink-soft leading-relaxed text-sm">
                  {researcher.biography}
                </p>
              </section>
            )}

            {/* Expertise */}
            {researcher.expertise && (
              <section>
                <h2 className="text-lg font-bold text-ink mb-3 flex items-center gap-2">
                  <span><Icon name="flask" /></span> Uzmanlık Alanları
                </h2>
                <div className="flex flex-wrap gap-2">
                  {researcher.expertise.split(',').map((e, i) => (
                    <span key={i} className="bg-gold/10 text-gold text-xs font-medium px-3 py-1.5 rounded-full">
                      {e.trim()}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Publications */}
            <section>
              <h2 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <span><Icon name="library" /></span> Yayınlar
                <span className="text-sm font-normal text-ink-mute">({researcher.documents?.length || 0})</span>
              </h2>
              {researcher.documents?.length > 0 ? (
                <div className="bg-panel rounded-2xl border border-line divide-y divide-line overflow-hidden">
                  {researcher.documents.map(doc => (
                    <PublicationRow key={doc.id} doc={doc} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-ink-mute text-sm bg-panel rounded-2xl border border-line">
                  Bu araştırmacıya ait yayın bulunamadı.
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: Stats Sidebar */}
          <aside className="space-y-4">
            <h3 className="text-sm font-semibold text-ink-soft uppercase tracking-wider mb-2">Akademik İstatistikler</h3>
            <StatCard icon="file" label="Yayın" value={researcher.documents?.length || 0} />
            <StatCard icon="eye" label="Görüntülenme" value={stats?.totalViews || 0} />
            <StatCard icon="download" label="İndirme" value={stats?.totalDownloads || 0} />
            <StatCard icon="heart" label="Beğeni" value={stats?.totalLikes || 0} />

            {/* Contact Card */}
            {researcher.phone && (
              <div className="bg-panel rounded-2xl border border-line p-5">
                <h4 className="text-sm font-semibold text-ink mb-3">İletişim</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-ink-soft">
                    <span><Icon name="phone" /></span>
                    <span>{researcher.phone}</span>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
