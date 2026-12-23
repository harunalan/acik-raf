'use client';

import Icon from '@/components/Icon';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then(res => {
        if (!res.ok) throw new Error('Yüklenemedi. Yetkiniz olmayabilir.');
        return res.json();
      })
      .then(json => {
        if (json.success) setData(json.data);
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-6 rounded-2xl">
        <h2 className="font-bold text-lg mb-2">Hata Oluştu</h2>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  const { stats, popularPublications, activeResearchers } = data;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-ink leading-tight">Dashboard</h1>
        <p className="text-sm text-ink-soft mt-1">Akademik platformunuzun genel performans ve içerik özeti</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { icon: 'users', label: 'Araştırmacılar', value: stats.totalResearchers, color: 'text-gold bg-gold/10' },
          { icon: 'library', label: 'Yayınlar (Kitap)', value: stats.totalPublications, color: 'text-gold bg-gold/10' },
          { icon: 'eye', label: 'Toplam Görüntülenme', value: stats.totalViews.toLocaleString('tr-TR'), color: 'text-gold bg-gold/10' },
          { icon: 'download', label: 'Toplam İndirme', value: stats.totalDownloads.toLocaleString('tr-TR'), color: 'text-gold bg-gold/10' },
          { icon: 'heart', label: 'Toplam Beğeni', value: stats.totalLikes.toLocaleString('tr-TR'), color: 'text-red-300 bg-red-500/10' },
        ].map((s, i) => (
          <div key={i} className="bg-panel border border-line rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${s.color}`}>
              <Icon name={s.icon} />
            </div>
            <div className="mt-4">
              <span className="block text-2xl font-bold text-ink leading-none">{s.value}</span>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-mute mt-1.5">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/admin/upload" className="flex items-center gap-4 bg-panel border border-line p-5 rounded-2xl hover:shadow-md transition-shadow group no-underline">
          <div className="w-12 h-12 bg-raised group-hover:bg-gold/10 rounded-xl flex items-center justify-center text-2xl transition-colors">
            <Icon name="upload" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">Yayın Ekle</h4>
            <p className="text-xs text-ink-mute mt-0.5">Yeni PDF/Kitap yükleyin</p>
          </div>
        </Link>

        <Link href="/admin/researchers" className="flex items-center gap-4 bg-panel border border-line p-5 rounded-2xl hover:shadow-md transition-shadow group no-underline">
          <div className="w-12 h-12 bg-raised group-hover:bg-gold/10 rounded-xl flex items-center justify-center text-2xl transition-colors">
            <Icon name="users" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">Araştırmacılar</h4>
            <p className="text-xs text-ink-mute mt-0.5">Akademik kadroyu yönetin</p>
          </div>
        </Link>

        <Link href="/admin/documents" className="flex items-center gap-4 bg-panel border border-line p-5 rounded-2xl hover:shadow-md transition-shadow group no-underline">
          <div className="w-12 h-12 bg-raised group-hover:bg-gold/10 rounded-xl flex items-center justify-center text-2xl transition-colors">
            <Icon name="book-open" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">Yayınları Düzenle</h4>
            <p className="text-xs text-ink-mute mt-0.5">Eserleri güncelleyin/silin</p>
          </div>
        </Link>
      </div>

      {/* Grid: Popular Publications & Active Researchers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Popular Publications */}
        <div className="bg-panel border border-line rounded-3xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-ink mb-4 pb-3 border-b border-line flex items-center gap-2">
            <span><Icon name="star" /></span> En Çok Okunan Yayınlar
          </h3>
          <div className="divide-y divide-line">
            {popularPublications.map((pub, idx) => (
              <div key={pub.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/document/${pub.id}`} target="_blank" className="text-sm font-semibold text-ink hover:text-gold transition-colors truncate block no-underline">
                    {pub.title}
                  </Link>
                  <span className="text-[10px] text-ink-mute font-bold uppercase tracking-wider mt-1 block">
                    {pub.category?.name || 'Genel'}
                  </span>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="block text-xs font-bold text-ink">{pub.views.toLocaleString('tr-TR')}</span>
                  <span className="block text-[10px] text-ink-mute">okuma</span>
                </div>
              </div>
            ))}
            {popularPublications.length === 0 && (
              <p className="text-ink-mute text-sm py-6 text-center">Henüz yayın bulunmuyor.</p>
            )}
          </div>
        </div>

        {/* Active Researchers */}
        <div className="bg-panel border border-line rounded-3xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-ink mb-4 pb-3 border-b border-line flex items-center gap-2">
            <span><Icon name="trending" /></span> En Aktif Araştırmacılar
          </h3>
          <div className="divide-y divide-line">
            {activeResearchers.map(r => (
              <div key={r.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/researchers/${r.slug}`} target="_blank" className="text-sm font-semibold text-ink hover:text-gold transition-colors block no-underline leading-tight">
                    {r.title ? `${r.title} ${r.name}` : r.name}
                  </Link>
                  <span className="text-[10px] text-ink-mute font-bold uppercase tracking-wider block mt-1">
                    {r.department} {r.institution && `· ${r.institution}`}
                  </span>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="block text-xs font-bold text-gold">{r.publicationCount}</span>
                  <span className="block text-[10px] text-ink-mute">yayın</span>
                </div>
              </div>
            ))}
            {activeResearchers.length === 0 && (
              <p className="text-ink-mute text-sm py-6 text-center">Henüz araştırmacı bulunmuyor.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
