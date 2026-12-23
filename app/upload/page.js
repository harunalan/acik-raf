'use client';

import Icon from '@/components/Icon';
import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (!data.user) router.push('/login');
    });
  }, [router]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === 'application/pdf') {
      setFile(droppedFile);
      if (!title) setTitle(droppedFile.name.replace('.pdf', ''));
    } else {
      setError('Lütfen sadece PDF dosyası yükleyin.');
    }
  }, [title]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile?.type === 'application/pdf') {
      setFile(selectedFile);
      if (!title) setTitle(selectedFile.name.replace('.pdf', ''));
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title) {
      setError('Lütfen dosya ve başlık girin.');
      return;
    }
    
    setUploading(true);
    setError('');

    try {
      // 1. Upload PDF
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      
      if (!uploadRes.ok) throw new Error(uploadData.error || 'Yükleme başarısız');

      // 2. Create Document record
      const docRes = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          type: 'Belge',
          pdfUrl: uploadData.data.url,
          pages: uploadData.data.pages,
          fileSize: uploadData.data.size,
          // user details will be attached by backend if configured, otherwise simple
        })
      });

      const docData = await docRes.json();
      if (docRes.ok) {
        router.push(`/document/${docData.data.id}`);
      } else {
        throw new Error(docData.error || 'Belge kaydedilemedi');
      }
    } catch (err) {
      setError(err.message);
      setUploading(false);
    }
  };

  return (
    <>
      <Navigation />
      <main className="container" style={{ padding: '110px 20px 7rem', maxWidth: '600px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '20px' }}>PDF Yükle</h1>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div 
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            style={{
              border: '2px dashed var(--border-subtle)',
              borderRadius: '12px',
              padding: '40px',
              textAlign: 'center',
              background: 'var(--bg-surface)',
              cursor: 'pointer'
            }}
            onClick={() => document.getElementById('pdf-upload').click()}
          >
            {file ? (
              <div style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</div>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}><Icon name="file" /></div>
                PDF dosyanızı buraya sürükleyin veya seçmek için tıklayın.
              </div>
            )}
            <input 
              type="file" 
              id="pdf-upload" 
              accept=".pdf" 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Başlık</label>
            <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>

          {error && <div style={{ color: 'var(--color-danger)' }}>{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={uploading || !file}>
            {uploading ? 'Yükleniyor...' : 'Yükle ve Kaydet'}
          </button>
        </form>
      </main>
    </>
  );
}
