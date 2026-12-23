'use client';

import Icon from '@/components/Icon';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function ResearcherForm({ initialData = null, isEdit = false }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    title: initialData?.title || '',
    orcid: initialData?.orcid || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    linkedIn: initialData?.linkedIn || '',
    googleScholar: initialData?.googleScholar || '',
    researchGate: initialData?.researchGate || '',
    website: initialData?.website || '',
    biography: initialData?.biography || '',
    expertise: initialData?.expertise || '',
    researchAreas: initialData?.researchAreas || '',
    academicHistory: initialData?.academicHistory || '',
    photo: initialData?.photo || '',
    faculty: initialData?.faculty || '',
    department: initialData?.department || '',
    institutionName: initialData?.institution?.name || '',
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Görsel boyutu 5 MB sınırını aşamaz.');
      return;
    }

    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setFormData(prev => ({ ...prev, photo: json.data.url }));
      } else {
        alert(json.error || json.message || 'Görsel yüklenemedi.');
      }
    } catch {
      alert('Görsel yüklenirken bağlantı hatası oluştu.');
    } finally {
      setUploading(false);
    }
  };

  const cleanUrl = (url) => {
    if (!url || !url.trim()) return null;
    let clean = url.trim();
    if (!/^https?:\/\//i.test(clean)) {
      clean = `https://${clean}`;
    }
    // Basic XSS check
    if (/javascript:/i.test(clean)) {
      return null;
    }
    return clean;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Ad Soyad alanı zorunludur.');
      return;
    }
    
    setLoading(true);
    setError(null);

    // Format URLs safely
    const formattedData = {
      ...formData,
      linkedIn: cleanUrl(formData.linkedIn),
      googleScholar: cleanUrl(formData.googleScholar),
      researchGate: cleanUrl(formData.researchGate),
      website: cleanUrl(formData.website),
    };

    const url = isEdit 
      ? `/api/admin/researchers/${initialData.id}`
      : '/api/admin/researchers';
    
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.push('/admin/researchers');
        router.refresh();
      } else {
        setError(data.error || data.message || 'Bir hata oluştu.');
      }
    } catch {
      setError('Ağ hatası. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl animate-fade-in pb-16" noValidate>
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl text-sm">
          <Icon name="alert" /> {error}
        </div>
      )}

      {/* Grid: Temel Bilgiler */}
      <div className="bg-panel border border-line rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-ink border-b border-line pb-2"><Icon name="user" /> Temel Bilgiler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="name">Ad Soyad *</label>
            <input
              type="text"
              name="name"
              id="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ahmet Yılmaz"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="title">Ünvan</label>
            <input
              type="text"
              name="title"
              id="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              placeholder="Prof. Dr., Doç. Dr., Dr. Öğr. Üyesi"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Profil Fotoğrafı</label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-raised hover:bg-raised text-ink text-xs font-semibold px-4 py-2.5 rounded-xl transition-all border border-line"
              >
                {uploading ? 'Yükleniyor...' : 'Görsel Seç'}
              </button>
              {formData.photo && (
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, photo: '' }))}
                  className="text-red-400 hover:underline text-xs"
                >
                  Kaldır
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Photo URL textbox & Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="form-group">
            <label className="form-label" htmlFor="photo">Fotoğraf URL (Yüklenen veya Harici)</label>
            <input
              type="text"
              name="photo"
              id="photo"
              className="form-input"
              value={formData.photo}
              onChange={handleChange}
              placeholder="https://example.com/avatar.jpg"
            />
          </div>
          {formData.photo && (
            <div>
              <span className="form-label block mb-2">Fotoğraf Önizleme</span>
              <img
                src={formData.photo}
                alt="Profil Önizleme"
                className="w-16 h-16 rounded-2xl object-cover border border-line shadow-sm"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Grid: Akademik Bilgiler */}
      <div className="bg-panel border border-line rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-ink border-b border-line pb-2"><Icon name="graduation" /> Akademik Bilgiler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="institutionName">Kurum / Üniversite</label>
            <input
              type="text"
              name="institutionName"
              id="institutionName"
              className="form-input"
              value={formData.institutionName}
              onChange={handleChange}
              placeholder="Boğaziçi Üniversitesi"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="faculty">Fakülte</label>
            <input
              type="text"
              name="faculty"
              id="faculty"
              className="form-input"
              value={formData.faculty}
              onChange={handleChange}
              placeholder="Fen-Edebiyat Fakültesi"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="department">Bölüm</label>
            <input
              type="text"
              name="department"
              id="department"
              className="form-input"
              value={formData.department}
              onChange={handleChange}
              placeholder="Bilgisayar Mühendisliği"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="expertise">Uzmanlık Alanı</label>
            <input
              type="text"
              name="expertise"
              id="expertise"
              className="form-input"
              value={formData.expertise}
              onChange={handleChange}
              placeholder="Yapay Zeka, Veri Bilimi (virgülle ayırın)"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="researchAreas">Araştırma Alanları (Tags)</label>
            <input
              type="text"
              name="researchAreas"
              id="researchAreas"
              className="form-input"
              value={formData.researchAreas}
              onChange={handleChange}
              placeholder="Büyük Dil Modelleri, NLP (virgülle ayırın)"
            />
          </div>
        </div>
      </div>

      {/* Grid: İletişim & Sosyal Medya */}
      <div className="bg-panel border border-line rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-ink border-b border-line pb-2"><Icon name="link" /> İletişim & Akademik Linkler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="email">E-posta</label>
            <input
              type="email"
              name="email"
              id="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="ad.soyad@example.edu"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="phone">Telefon</label>
            <input
              type="text"
              name="phone"
              id="phone"
              className="form-input"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+90 532 000 0000"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="orcid">ORCID No / Linki</label>
            <input
              type="text"
              name="orcid"
              id="orcid"
              className="form-input"
              value={formData.orcid}
              onChange={handleChange}
              placeholder="0000-0001-2345-6789"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="linkedIn">LinkedIn URL</label>
            <input
              type="text"
              name="linkedIn"
              id="linkedIn"
              className="form-input"
              value={formData.linkedIn}
              onChange={handleChange}
              placeholder="linkedin.com/in/ahmet-yilmaz"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="googleScholar">Google Scholar URL</label>
            <input
              type="text"
              name="googleScholar"
              id="googleScholar"
              className="form-input"
              value={formData.googleScholar}
              onChange={handleChange}
              placeholder="scholar.google.com/citations?user=..."
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="researchGate">ResearchGate URL</label>
            <input
              type="text"
              name="researchGate"
              id="researchGate"
              className="form-input"
              value={formData.researchGate}
              onChange={handleChange}
              placeholder="researchgate.net/profile/Ahmet-Yilmaz"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="website">Kişisel Web Sitesi URL</label>
            <input
              type="text"
              name="website"
              id="website"
              className="form-input"
              value={formData.website}
              onChange={handleChange}
              placeholder="ahmetyilmaz.com"
            />
          </div>
        </div>
      </div>

      {/* Grid: Detay Metinleri */}
      <div className="bg-panel border border-line rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-ink border-b border-line pb-2"><Icon name="pencil" /> Biyografi & Özgeçmiş</h3>
        <div className="form-group">
          <label className="form-label" htmlFor="biography">Kısa Biyografi</label>
          <textarea
            name="biography"
            id="biography"
            className="form-textarea"
            value={formData.biography}
            onChange={handleChange}
            placeholder="Araştırmacı hakkında kısa biyografik bilgi..."
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="academicHistory">Akademik Geçmiş / Özgeçmiş</label>
          <textarea
            name="academicHistory"
            id="academicHistory"
            className="form-textarea"
            value={formData.academicHistory}
            onChange={handleChange}
            placeholder="Lisans, Yüksek Lisans, Doktora dereceleri ve geçmiş akademik deneyimler..."
            rows={5}
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={() => router.push('/admin/researchers')}
          className="px-6 py-2.5 border border-line text-sm font-semibold rounded-xl text-ink-soft hover:bg-raised transition-colors"
          disabled={loading || uploading}
        >
          Vazgeç
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 bg-gold hover:bg-gold-light text-night text-sm font-semibold rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
          disabled={loading || uploading}
        >
          {loading ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </div>
    </form>
  );
}
