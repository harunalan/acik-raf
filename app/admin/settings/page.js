'use client';

import Icon from '@/components/Icon';
import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const [username, setUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password rules validation
  const rules = {
    length: newPassword ? newPassword.length >= 8 : true,
    hasUpper: newPassword ? /[A-Z]/.test(newPassword) : true,
    hasLower: newPassword ? /[a-z]/.test(newPassword) : true,
    hasDigit: newPassword ? /[0-9]/.test(newPassword) : true,
    hasSpecial: newPassword ? /[^A-Za-z0-9]/.test(newPassword) : true,
  };
  const isPasswordValid = Object.values(rules).every(Boolean);

  useEffect(() => {
    // Fetch admin settings profile
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(json => {
        const payload = json?.data ?? json;
        if (json.success && payload) {
          setUsername(payload.username || '');
        }
        setInitialLoading(false);
      })
      .catch(() => {
        setInitialLoading(false);
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim()) {
      setError('Kullanıcı adı boş olamaz.');
      return;
    }

    if (!currentPassword) {
      setError('Güvenlik nedeniyle değişiklikleri kaydetmek için mevcut şifrenizi girmeniz gerekmektedir.');
      return;
    }

    if (newPassword) {
      if (!isPasswordValid) {
        setError('Yeni şifreniz güvenlik kurallarına uygun olmalıdır.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Yeni şifreler eşleşmiyor.');
        return;
      }
    }

    setLoading(true);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          currentPassword,
          newPassword: newPassword || undefined,
          confirmPassword: confirmPassword || undefined
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Giriş bilgileriniz başarıyla güncellendi.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setError(data.message || data.error || 'Bilgiler güncellenemedi.');
      }
    } catch {
      setError('Sunucuyla bağlantı kurulamadı. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh' }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '650px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <h1 className="page-title"><Icon name="settings" /> Ayarlar</h1>
        <p className="page-subtitle">Yönetici giriş bilgilerini düzenleyin</p>
      </div>

      <div className="card" style={{ padding: '32px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
        <form onSubmit={handleSubmit} noValidate>
          
          {/* Bölüm 1: Profil Bilgileri */}
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span><Icon name="user" /></span> Profil Bilgileri
          </h3>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label" htmlFor="username-settings-input">Kullanıcı Adı</label>
            <input
              id="username-settings-input"
              type="text"
              className="form-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Yönetici kullanıcı adı"
              required
            />
          </div>

          <div className="divider" style={{ margin: '24px 0' }} />

          {/* Bölüm 2: Şifre Güncelleme */}
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span><Icon name="lock" /></span> Şifre Değiştir
          </h3>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label" htmlFor="new-password-input">Yeni Şifre</label>
            <input
              id="new-password-input"
              type="password"
              className="form-input"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Yeni şifreniz (değiştirmek istemiyorsanız boş bırakın)"
            />

            {/* Yeni Şifre Kuralları Görsel Listesi */}
            {newPassword && (
              <div style={{
                marginTop: '12px',
                padding: '12px',
                background: 'var(--bg-surface)',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.78rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}>
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Şifre Güvenlik Kuralları:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                  <span style={{ color: rules.length ? '#10B981' : '#EF4444' }}>
                    {rules.length ? <Icon name="check" /> : <Icon name="x" />} En az 8 karakter
                  </span>
                  <span style={{ color: rules.hasUpper ? '#10B981' : '#EF4444' }}>
                    {rules.hasUpper ? <Icon name="check" /> : <Icon name="x" />} Büyük harf (A-Z)
                  </span>
                  <span style={{ color: rules.hasLower ? '#10B981' : '#EF4444' }}>
                    {rules.hasLower ? <Icon name="check" /> : <Icon name="x" />} Küçük harf (a-z)
                  </span>
                  <span style={{ color: rules.hasDigit ? '#10B981' : '#EF4444' }}>
                    {rules.hasDigit ? <Icon name="check" /> : <Icon name="x" />} Rakam (0-9)
                  </span>
                  <span style={{ color: rules.hasSpecial ? '#10B981' : '#EF4444' }}>
                    {rules.hasSpecial ? <Icon name="check" /> : <Icon name="x" />} Özel karakter
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label" htmlFor="confirm-password-input">Yeni Şifre (Tekrar)</label>
            <input
              id="confirm-password-input"
              type="password"
              className="form-input"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Yeni şifrenizi tekrar girin"
              disabled={!newPassword}
            />
          </div>

          <div className="divider" style={{ margin: '24px 0' }} />

          {/* Bölüm 3: Onay ve Doğrulama */}
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span><Icon name="key" /></span> Kimlik Doğrulama
          </h3>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label" htmlFor="current-password-input" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Mevcut Şifre *</label>
            <input
              id="current-password-input"
              type="password"
              className="form-input"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              placeholder="Değişiklikleri kaydetmek için mevcut şifrenizi girin"
              required
              style={{ borderColor: 'var(--color-primary-light)' }}
            />
          </div>

          {/* Hata Mesajı */}
          {error && (
            <div style={{
              background: 'rgba(215, 134, 118, 0.1)',
              border: '1px solid rgba(215, 134, 118, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              marginBottom: '20px',
              color: 'var(--color-danger)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <Icon name="alert" /> {error}
            </div>
          )}

          {/* Başarı Mesajı */}
          {success && (
            <div style={{
              background: 'rgba(217,174,98,0.1)',
              border: '1px solid rgba(217,174,98,0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              marginBottom: '20px',
              color: 'var(--color-primary)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <Icon name="check-circle" /> {success}
            </div>
          )}

          {/* Kaydet Butonu */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.2s' }}
            disabled={loading || (newPassword && !isPasswordValid)}
            id="settings-submit-btn"
          >
            {loading ? (
              <>
                <div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                Bilgiler Güncelleniyor...
              </>
            ) : (
              <><Icon name="settings" /> Değişiklikleri Kaydet</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
