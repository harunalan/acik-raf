'use client';

import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import { useState, useEffect, useRef } from 'react';
import { notifyDocumentsChanged } from '@/hooks/useDocuments';
import { COVER_GRADIENTS, coverTone } from '@/lib/storage';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export default function UploadPage() {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [success, setSuccess] = useState(false);
  const [selectedGradient, setSelectedGradient] = useState(COVER_GRADIENTS[0]);

  // Dropdown lists
  const [categories, setCategories] = useState([]);
  const [researchers, setResearchers] = useState([]);
  const [researcherMenuOpen, setResearcherMenuOpen] = useState(false);
  const [researcherSearch, setResearcherSearch] = useState('');

  const [form, setForm] = useState({
    title: '',
    abstract: '',
    type: 'Makale',
    language: 'tr',
    pdfUrl: '',
    pages: '',
    fileSize: '',
    publishDate: new Date().toISOString().split('T')[0],
    categoryId: '',
    researcherIds: [],
  });

  useEffect(() => {
    // Fetch categories
    fetch('/api/categories')
      .then(res => res.json())
      .then(json => {
        if (json.success) setCategories(json.data.categories || []);
      })
      .catch(console.error);

    // Fetch researchers
    fetch('/api/admin/researchers')
      .then(res => res.json())
      .then(json => {
        if (json.success) setResearchers(json.data.researchers || []);
      })
      .catch(console.error);
  }, []);

  const validateFile = (file) => {
    if (!file) return 'Dosya seçin';
    if (file.type !== 'application/pdf') return 'Yalnızca PDF dosyaları kabul edilir';
    if (file.size > MAX_FILE_SIZE) return "Dosya boyutu 50MB'dan büyük olamaz";
    return null;
  };

  const handleFileSelect = (file) => {
    setFileError('');
    const err = validateFile(file);
    if (err) { setFileError(err); return; }
    setSelectedFile(file);

    // Auto-fill title from filename
    if (!form.title) {
      const name = file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ').trim();
      setForm(f => ({ ...f, title: name }));
    }

    // Set file size
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    setForm(f => ({ ...f, fileSize: `${sizeMB} MB` }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedFile && !form.pdfUrl) {
      setFileError('Dosya seçin veya PDF URL girin');
      return;
    }
    if (!form.title.trim()) {
      setFileError('Başlık zorunludur');
      return;
    }
    if (!form.researcherIds || form.researcherIds.length === 0) {
      setFileError('En az bir yazar / araştırmacı seçilmesi zorunludur');
      return;
    }

    setUploading(true);
    let pdfUrl = form.pdfUrl;
    let pages = parseInt(form.pages) || 0;
    let fileSize = form.fileSize || 'Bilinmiyor';

    try {
      // 1. File Upload
      if (selectedFile) {
        setUploadProgress('PDF yükleniyor...');
        const fd = new FormData();
        fd.append('file', selectedFile);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: fd,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.message || err.error || 'Dosya yüklenemedi');
        }

        const uploadData = await uploadRes.json();
        const uploadPayload = uploadData?.data ?? uploadData;
        pdfUrl = uploadPayload.url;
        fileSize = uploadPayload.size || fileSize;

        if (uploadPayload.pages && uploadPayload.pages > 0) {
          pages = uploadPayload.pages;
          setForm(f => ({ ...f, pages: String(uploadPayload.pages) }));
          setUploadProgress(`PDF yüklendi — ${uploadPayload.pages} sayfa tespit edildi`);
        } else {
          setUploadProgress('PDF yüklendi');
        }
      }

      // 2. Document Save
      setUploadProgress('Doküman kaydediliyor...');

      const docRes = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          abstract: form.abstract.trim(),
          type: form.type,
          language: form.language,
          pdfUrl,
          pages,
          fileSize,
          coverGradient: selectedGradient,
          publishDate: form.publishDate,
          categoryId: form.categoryId || undefined,
          researcherIds: form.researcherIds,
        }),
      });

      if (!docRes.ok) {
        const err = await docRes.json();
        throw new Error(err.message || err.error || 'Doküman kaydedilemedi');
      }

      notifyDocumentsChanged();
      setUploading(false);
      setSuccess(true);
      setTimeout(() => { window.location.href = '/admin/documents'; }, 1800);

    } catch (err) {
      setFileError(err.message);
      setUploading(false);
      setUploadProgress('');
    }
  };

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}><Icon name="check-circle" /></div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: '8px' }}>Doküman Yüklendi!</h2>
        <p style={{ color: 'var(--text-muted)' }}>Kitaplar sayfasına yönlendiriliyorsunuz...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title"><Icon name="upload" /> Doküman Ekle</h1>
        <p className="page-subtitle">Kütüphaneye yeni bir akademik yayın ekleyin</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-split">

          {/* Left Column */}
          <div>
            {/* PDF File Input */}
            <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}><Icon name="file" /> PDF Dosyası</h3>

              <div
                className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => fileInputRef.current?.click()}
                id="upload-drop-zone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: 'none' }}
                  onChange={e => handleFileSelect(e.target.files[0])}
                  id="file-input"
                />
                {selectedFile ? (
                  <>
                    <span className="upload-zone-icon"><Icon name="file" /></span>
                    <div className="upload-zone-title" style={{ color: 'var(--color-success)' }}>
                      <Icon name="check" /> {selectedFile.name}
                    </div>
                    <div className="upload-zone-subtitle">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      {form.pages ? ` · ${form.pages} sayfa` : ''}
                      {' '}· Değiştirmek için tıklayın
                    </div>
                  </>
                ) : (
                  <>
                    <span className="upload-zone-icon"><Icon name="folder" /></span>
                    <div className="upload-zone-title">PDF sürükleyin veya tıklayın</div>
                    <div className="upload-zone-subtitle">Maks. 50 MB · Sayfa sayısı otomatik tespit edilir</div>
                  </>
                )}
              </div>

              {fileError && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  color: 'var(--color-danger)', fontSize: '0.875rem',
                  marginTop: '10px', padding: '8px 12px',
                  background: 'rgba(215,134,118,0.08)', borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(215,134,118,0.2)',
                }}>
                  <Icon name="alert" /> {fileError}
                </div>
              )}

              <div className="divider" />

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Veya Harici PDF URL Girin</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://example.com/document.pdf"
                  value={form.pdfUrl}
                  onChange={e => setForm(f => ({ ...f, pdfUrl: e.target.value }))}
                  id="pdf-url-input"
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                  Dosya yüklemeden harici PDF URL de kabul edilir
                </p>
              </div>
            </div>

            {/* Document details */}
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}><Icon name="pencil" /> Doküman Bilgileri</h3>

              <div className="form-group">
                <label className="form-label" htmlFor="title-input">Başlık *</label>
                <input
                  id="title-input"
                  type="text"
                  className="form-input"
                  placeholder="Doküman başlığı"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="abstract-input">Özet / Açıklama</label>
                <textarea
                  id="abstract-input"
                  className="form-textarea"
                  placeholder="Doküman hakkında kısa bir özet..."
                  value={form.abstract}
                  onChange={e => setForm(f => ({ ...f, abstract: e.target.value }))}
                  rows={4}
                />
              </div>

              {/* Grid: Type, Language, Pages, Publish Date */}
              <div className="form-cols" style={{ marginBottom: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="type-select">Yayın Türü</label>
                  <select
                    id="type-select"
                    className="form-select"
                    value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  >
                    {[
                      'Makale', 'Tez', 'Kitap', 'Bildiri', 'Rapor', 'Kitap Bölümü',
                      'Ders Notu', 'Sunum', 'Patent', 'Ansiklopedi Maddesi',
                      'Proje Raporu', 'İnceleme Yazısı', 'Editöre Mektup', 'Diğer'
                    ].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="publishDate">Yayımlanma Tarihi *</label>
                  <input
                    type="date"
                    id="publishDate"
                    className="form-input"
                    value={form.publishDate}
                    onChange={e => setForm(f => ({ ...f, publishDate: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-cols" style={{ marginBottom: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="language-select">Dil</label>
                  <select
                    id="language-select"
                    className="form-select"
                    value={form.language}
                    onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
                  >
                    <option value="tr">Türkçe</option>
                    <option value="en">İngilizce</option>
                    <option value="de">Almanca</option>
                    <option value="fr">Fransızca</option>
                    <option value="ar">Arapça</option>
                    <option value="other">Diğer</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pages-input">
                    Sayfa Sayısı
                    {form.pages && Number(form.pages) > 0 && (
                      <span style={{ color: 'var(--color-success)', fontSize: '0.75rem', marginLeft: '6px' }}>
                        <Icon name="check" /> Otomatik
                      </span>
                    )}
                  </label>
                  <input
                    id="pages-input"
                    type="number"
                    className="form-input"
                    placeholder="Otomatik tespit edilir"
                    value={form.pages}
                    onChange={e => setForm(f => ({ ...f, pages: e.target.value }))}
                    min="0"
                  />
                </div>
              </div>

              {/* Grid: Category and Researcher Selection */}
              <div className="form-cols">
                <div className="form-group">
                  <label className="form-label" htmlFor="category-select">Kategori (Kitap Türü)</label>
                  <select
                    id="category-select"
                    className="form-select"
                    value={form.categoryId}
                    onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                  >
                    <option value="">Kategori Seçin</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ position: 'relative' }}>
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
                    id="researcher-drawer-trigger"
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '90%', fontSize: '0.9rem' }}>
                      {form.researcherIds && form.researcherIds.length > 0
                        ? researchers
                            .filter(r => form.researcherIds.includes(r.id))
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
                        maxHeight: '180px',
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
                            const isChecked = form.researcherIds?.includes(r.id);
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
                                    const currentIds = form.researcherIds || [];
                                    const nextIds = isChecked
                                      ? currentIds.filter(id => id !== r.id)
                                      : [...currentIds, r.id];
                                    setForm(f => ({ ...f, researcherIds: nextIds }));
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
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px', display: 'block' }}>
                    Birden fazla yazar seçebilirsiniz.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Cover */}
          <div>
            <div className="card" style={{ padding: '24px', position: 'sticky', top: '80px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}><Icon name="palette" /> Kapak Tasarımı</h3>

              {/* Preview */}
              <div className="book-stage" style={{ borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
                <BookCover doc={{ ...form, title: form.title || 'Başlık', coverGradient: selectedGradient }} />
              </div>

              <label className="form-label">Renk Teması</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', marginBottom: '16px' }}>
                {COVER_GRADIENTS.map((g, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedGradient(g)}
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      background: coverTone(g),
                      borderRadius: '8px',
                      border: selectedGradient === g ? '3px solid var(--color-primary)' : '3px solid transparent',
                      cursor: 'pointer',
                      outline: selectedGradient === g ? '2px solid white' : 'none',
                      outlineOffset: '-5px',
                    }}
                    id={`gradient-${i}`}
                    title={`Tema ${i + 1}`}
                  />
                ))}
              </div>

              <div className="divider" />

              {/* Progress status */}
              {uploadProgress && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  marginBottom: '12px', color: 'var(--text-secondary)',
                  fontSize: '0.85rem', padding: '8px 0',
                }}>
                  <div className="loading-spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} />
                  {uploadProgress}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '1rem', borderRadius: 'var(--radius-md)' }}
                disabled={uploading}
                id="upload-submit-btn"
              >
                {uploading ? (
                  <>
                    <div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                    Yükleniyor...
                  </>
                ) : (
                  <><Icon name="upload" /> Dokümanı Kaydet</>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
