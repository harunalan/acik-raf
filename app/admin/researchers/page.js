'use client';

import Icon from '@/components/Icon';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminResearchersPage() {
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResearchers = () => {
    fetch('/api/admin/researchers')
      .then(res => {
        if (!res.ok) throw new Error('Yüklenemedi. Yetkiniz olmayabilir.');
        return res.json();
      })
      .then(json => {
        if (json.success) setResearchers(json.data.researchers || []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResearchers();
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/researchers/${deleteId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setResearchers(prev => prev.filter(r => r.id !== deleteId));
        setDeleteId(null);
      } else {
        const data = await res.json();
        alert(data.error || 'Silinemedi.');
      }
    } catch {
      alert('Silme sırasında hata oluştu.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading && researchers.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink leading-tight"><Icon name="users" /> Araştırmacılar</h1>
          <p className="text-sm text-ink-soft mt-1">Akademik kadroyu ve araştırmacı profillerini yönetin</p>
        </div>
        <Link
          href="/admin/researchers/create"
          className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-night text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 no-underline"
          id="add-researcher-btn"
        >
          <Icon name="plus" /> Araştırmacı Ekle
        </Link>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-panel border border-line rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-raised border-b border-line text-xs font-bold uppercase tracking-wider text-ink-mute">
                <th className="py-4 px-6">Araştırmacı</th>
                <th className="py-4 px-6">Kurum / Bölüm</th>
                <th className="py-4 px-6">Uzmanlık</th>
                <th className="py-4 px-6 text-center">Yayın</th>
                <th className="py-4 px-6 text-center">Okuma</th>
                <th className="py-4 px-6 text-center">İndirme</th>
                <th className="py-4 px-6 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm text-ink-soft">
              {researchers.map(r => (
                <tr key={r.id} className="hover:bg-raised transition-colors">
                  {/* Profil */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      {r.photo ? (
                        <img src={r.photo} alt={r.name} className="w-9 h-9 rounded-xl object-cover shadow-sm" />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-gold/10 text-gold flex items-center justify-center font-bold text-xs">
                          {(() => {
                            const parts = r.name?.trim().split(/\s+/) || [];
                            if (parts.length === 0) return '?';
                            if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
                            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
                          })()}
                        </div>
                      )}
                      <div>
                        <span className="font-semibold text-ink block">{r.name}</span>
                        {r.title && <span className="text-[10px] text-gold font-bold uppercase tracking-wider block mt-0.5">{r.title}</span>}
                      </div>
                    </div>
                  </td>
                  {/* Kurum */}
                  <td className="py-4 px-6">
                    <span className="text-ink font-medium block truncate max-w-[150px]">{r.institution?.name || 'Belirtilmemiş'}</span>
                    {r.department && <span className="text-xs text-ink-mute block truncate max-w-[150px]">{r.department}</span>}
                  </td>
                  {/* Uzmanlık */}
                  <td className="py-4 px-6">
                    <span className="truncate block max-w-[180px] text-xs text-ink-soft bg-raised border border-line px-2.5 py-1 rounded-lg">
                      {r.expertise || 'Girilmemiş'}
                    </span>
                  </td>
                  {/* Yayın */}
                  <td className="py-4 px-6 text-center font-semibold text-ink">{r.totalPublications || 0}</td>
                  {/* Okuma */}
                  <td className="py-4 px-6 text-center font-medium text-ink-soft">{r.totalViews?.toLocaleString('tr-TR') || 0}</td>
                  {/* İndirme */}
                  <td className="py-4 px-6 text-center font-medium text-ink-soft">{r.totalDownloads?.toLocaleString('tr-TR') || 0}</td>
                  {/* İşlemler */}
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/researchers/edit/${r.id}`}
                        className="w-8 h-8 flex items-center justify-center bg-raised hover:bg-raised text-ink-soft rounded-lg transition-colors border border-line no-underline"
                        title="Düzenle"
                      >
                        <Icon name="pencil" />
                      </Link>
                      <button
                        onClick={() => setDeleteId(r.id)}
                        className="w-8 h-8 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/30"
                        title="Sil"
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {researchers.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-ink-mute">
                    Henüz araştırmacı eklenmemiş.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-panel border border-line rounded-3xl p-6 max-w-sm w-full shadow-xl animate-fade-in-up">
            <h3 className="text-base font-bold text-ink mb-2"><Icon name="trash" /> Araştırmacıyı Sil?</h3>
            <p className="text-xs text-ink-soft leading-relaxed mb-6">
              Bu araştırmacı profilini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz. Araştırmacıya ait yayınlar silinmez.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="px-4 py-2 border border-line text-sm font-semibold rounded-xl text-ink-soft hover:bg-raised transition-colors disabled:opacity-50"
              >
                İptal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                {deleting ? 'Siliniyor...' : 'Evet, Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
