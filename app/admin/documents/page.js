'use client';

import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notifyDocumentsChanged, useDocuments } from '@/hooks/useDocuments';

export default function AdminDocumentsPage() {
  const { docs, loading, refresh } = useDocuments();
  const [search, setSearch] = useState('');
  const [editingDoc, setEditingDoc] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [researchers, setResearchers] = useState([]);
  const [researcherMenuOpen, setResearcherMenuOpen] = useState(false);
  const [researcherSearch, setResearcherSearch] = useState('');

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(json => {
        if (json.success) setCategories(json.data.categories || []);
      })
      .catch(console.error);

    fetch('/api/admin/researchers')
      .then(res => res.json())
      .then(json => {
        if (json.success) setResearchers(json.data.researchers || []);
      })
      .catch(console.error);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Silinemedi');
      notifyDocumentsChanged();
      refresh();
      setDeleteConfirm(null);
      showToast('Kitap silindi.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/documents/${editingDoc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingDoc.title.trim(),
          abstract: editingDoc.abstract.trim(),
          categoryId: editingDoc.categoryId || null,
          researcherIds: editingDoc.researcherIds || [],
        }),
      });

      if (!res.ok) throw new Error('Güncellenemedi');
      notifyDocumentsChanged();
      refresh();
      setEditingDoc(null);
      showToast('Kitap güncellendi.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredDocs = docs.filter(d =>
    d.title?.toLowerCase().includes(search.toLowerCase()) ||
    d.author?.toLowerCase().includes(search.toLowerCase()) ||
    d.category?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="page-title"><Icon name="library" /> Kitaplar</h1>
          <p className="page-subtitle">{docs.length} kitap · PostgreSQL · Yönet ve düzenle</p>
        </div>
        <Link href="/admin/upload" className="btn btn-primary" id="add-new-doc-btn">
          + Yeni Kitap
        </Link>
      </div>

      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}><Icon name="search" /></span>
        <input
          type="text"
          className="form-input"
          aria-label="Kitaplarda ara"
          placeholder="Başlık, yazar veya kategori ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ paddingLeft: '36px' }}
          id="doc-search-input"
        />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Kitap</th>
              <th>Kategori</th>
              <th>Okuma</th>
              <th>Boyut</th>
              <th>Eklenme</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  {search ? 'Sonuç bulunamadı' : 'Henüz kitap yok'}
                </td>
              </tr>
            ) : (
              filteredDocs.map(doc => (
                <tr key={doc.id} id={`doc-row-${doc.id}`}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <BookCover doc={doc} size="sm" className="w-8" />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem', maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {doc.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{doc.author}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{doc.category}</span></td>
                  <td><span style={{ fontWeight: 600 }}>{(doc.views || 0).toLocaleString('tr-TR')}</span></td>
                  <td>{doc.fileSize || '-'}</td>
                  <td>{doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString('tr-TR') : '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link href={`/document/${doc.id}`} target="_blank" className="btn btn-ghost btn-sm" title="Görüntüle" aria-label="Görüntüle" id={`view-doc-${doc.id}`}><Icon name="eye" /></Link>
                      <button
                        onClick={() => setEditingDoc({
                          id: doc.id,
                          title: doc.title,
                          abstract: doc.abstract || '',
                          categoryId: doc.categoryId || '',
                          researcherIds: doc.researchers ? doc.researchers.map(r => r.id) : [],
                        })}
                        className="btn btn-secondary btn-sm"
                        title="Düzenle" aria-label="Düzenle"
                        id={`edit-doc-${doc.id}`}
                      ><Icon name="pencil" /></button>
                      <button
                        onClick={() => setDeleteConfirm(doc)}
                        className="btn btn-danger btn-sm"
                        title="Sil" aria-label="Sil"
                        id={`delete-doc-${doc.id}`}
                      ><Icon name="trash" /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingDoc && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditingDoc(null)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title"><Icon name="pencil" /> Kitabı Düzenle</h2>
              <button onClick={() => setEditingDoc(null)} className="btn btn-ghost btn-icon" id="close-edit-modal"><Icon name="x" /></button>
            </div>
            <form onSubmit={handleEdit}>
              <div className="form-group">
                <label className="form-label">Başlık *</label>
                <input type="text" className="form-input" value={editingDoc.title} onChange={e => setEditingDoc({ ...editingDoc, title: e.target.value })} required id="edit-title-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Açıklama / Özet</label>
                <textarea className="form-textarea" value={editingDoc.abstract} onChange={e => setEditingDoc({ ...editingDoc, abstract: e.target.value })} rows={3} id="edit-abstract-input" />
              </div>
              
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label">Kategori</label>
                <select className="form-select" value={editingDoc.categoryId} onChange={e => setEditingDoc({ ...editingDoc, categoryId: e.target.value })} id="edit-category-select">
                  <option value="">Kategori Seçin</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>

              <div className="form-group" style={{ position: 'relative', marginBottom: '20px' }}>
                <label className="form-label">Yazarlar / Araştırmacılar *</label>
                
                {/* Click outside to close backdrop */}
                {researcherMenuOpen && (
                  <div 
                    onClick={() => setResearcherMenuOpen(false)}
                    style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'transparent' }} 
                  />
                )}

                {/* Trigger Button */}
                <button
                  type="button"
                  onClick={() => setResearcherMenuOpen(!researcherMenuOpen)}
                  className="form-input"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: 'var(--bg-surface)',
                    width: '100%'
                  }}
                  id="edit-researcher-drawer-trigger"
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '90%', fontSize: '0.9rem' }}>
                    {editingDoc.researcherIds && editingDoc.researcherIds.length > 0
                      ? researchers
                          .filter(r => editingDoc.researcherIds.includes(r.id))
                          .map(r => r.title ? `${r.title} ${r.name}` : r.name)
                          .join(', ')
                      : 'Yazar(ları) Seçin...'}
                  </span>
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    transition: 'transform 0.2s',
                    transform: researcherMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}>
                    ▼
                  </span>
                </button>

                {/* Dropdown / Drawer Panel */}
                {researcherMenuOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 100,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                    marginTop: '6px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}>
                    {/* Search box inside Drawer */}
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Yazar ara..."
                      value={researcherSearch}
                      onChange={e => setResearcherSearch(e.target.value)}
                      style={{ padding: '6px 10px', fontSize: '0.85rem', marginBottom: '4px' }}
                      onClick={e => e.stopPropagation()}
                    />

                    {/* Scrollable list */}
                    <div style={{
                      maxHeight: '140px',
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      {researchers.filter(r => 
                        r.name.toLowerCase().includes(researcherSearch.toLowerCase()) ||
                        (r.title && r.title.toLowerCase().includes(researcherSearch.toLowerCase()))
                      ).length === 0 ? (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '6px' }}>Sonuç bulunamadı.</span>
                      ) : (
                        researchers.filter(r => 
                          r.name.toLowerCase().includes(researcherSearch.toLowerCase()) ||
                          (r.title && r.title.toLowerCase().includes(researcherSearch.toLowerCase()))
                        ).map(r => {
                          const isChecked = editingDoc.researcherIds?.includes(r.id);
                          return (
                            <label key={r.id} style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '6px 8px',
                              cursor: 'pointer',
                              borderRadius: 'var(--radius-sm)',
                              background: isChecked ? 'rgba(217,174,98,0.08)' : 'transparent',
                              transition: 'background 0.2s',
                              userSelect: 'none'
                            }}>
                              <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {
                                    const currentIds = editingDoc.researcherIds || [];
                                    const nextIds = isChecked
                                      ? currentIds.filter(id => id !== r.id)
                                      : [...currentIds, r.id];
                                    setEditingDoc({ ...editingDoc, researcherIds: nextIds });
                                  }}
                                  style={{
                                    width: '16px',
                                    height: '16px',
                                    accentColor: 'var(--color-primary)',
                                    cursor: 'pointer'
                                  }}
                                />
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                                  {r.title ? `${r.title} ${r.name}` : r.name}
                                </span>
                              </label>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button type="button" onClick={() => setEditingDoc(null)} className="btn btn-ghost" id="cancel-edit-btn">İptal</button>
                <button type="submit" className="btn btn-primary" disabled={saving || !editingDoc.researcherIds?.length} id="save-edit-btn">
                  {saving ? <><div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Kaydediliyor...</> : <><Icon name="save" /> Kaydet</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div style={{ textAlign: 'center', padding: '8px 0 24px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}><Icon name="trash" /></div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>Kitabı Sil</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                “<strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.title}</strong>” kitabını kalıcı olarak silmek istiyor musunuz?
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary" style={{ flex: 1 }} id="cancel-delete-btn">İptal</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} className="btn btn-danger" style={{ flex: 1 }} id="confirm-delete-btn"><Icon name="trash" /> Sil</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <span>{toast.type === 'success' ? <Icon name="check-circle" /> : <Icon name="x-circle" />}</span>
            <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

