'use client';

import Icon from '@/components/Icon';
import { useState, useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const subscribeEmpty = () => () => {};

export default function AdminLoginPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const inactivityMsg = useSyncExternalStore(
    subscribeEmpty,
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('reason') === 'inactivity',
    () => false
  );
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(json => {
        const payload = json?.data ?? json;
        if (payload?.authenticated && payload?.role === 'admin') {
          router.replace('/admin/dashboard');
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        setCheckingSession(false);
      });
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/admin/dashboard');
      } else {
        setError(data.message || data.error || 'Giriş başarısız.');
        setLoading(false);
      }
    } catch {
      setError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-base)' }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <main className="login-page">

      <div className="login-card">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            boxShadow: '0 8px 24px rgba(217,174,98,0.15)',
            border: '1px solid var(--border-subtle)',
          }}>
            <img src="/logo.svg" width="60" height="60" alt="Açık Raf Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <h1 style={{
            fontSize: '1.6rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '6px',
            fontFamily: 'var(--font-display)',
          }}>
            Açık Raf
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Yönetici paneline giriş yapın
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="username-input">
              Kullanıcı Adı
            </label>
            <input
              id="username-input"
              type="text"
              className="form-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
              required
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Şifre</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                style={{ paddingRight: '48px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '4px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  fontSize: '1.1rem',
                  padding: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
                id="toggle-password-btn"
                aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showPassword ? <Icon name="eye-off" /> : <Icon name="eye" />}
              </button>
            </div>
          </div>

          {inactivityMsg && (
            <div style={{
              background: 'rgba(235, 178, 96, 0.1)',
              border: '1px solid rgba(235, 178, 96, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              marginBottom: '16px',
              color: 'var(--color-warning)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <Icon name="clock" /> Güvenliğiniz için 15 dakika hareketsiz kaldığınızdan oturumunuz kapatıldı.
            </div>
          )}

          {error && (
            <div style={{
              background: 'rgba(215, 134, 118, 0.1)',
              border: '1px solid rgba(215, 134, 118, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              marginBottom: '16px',
              color: 'var(--color-danger)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <Icon name="alert" /> {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '1rem', borderRadius: 'var(--radius-md)' }}
            disabled={loading}
            id="login-submit-btn"
          >
            {loading ? (
              <>
                <div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                Giriş yapılıyor…
              </>
            ) : (
              <><Icon name="lock" /> Giriş Yap</>
            )}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-subtle)',
        }}>
          <Link
            href="/"
            style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textDecoration: 'none' }}
          >
            <Icon name="arrow-left" /> Ana sayfaya dön
          </Link>
        </div>
      </div>
    </main>
  );
}
