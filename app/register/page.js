'use client';

import Icon from '@/components/Icon';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        window.location.href = '/library';
      } else {
        setError(data.message || data.error || 'Kayıt başarısız.');
        setLoading(false);
      }
    } catch {
      setError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
      setLoading(false);
    }
  };

  return (
    <main className="login-page">

      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>Hesap Oluştur</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Kitaplığa katılın ve okumaya başlayın.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="username-input">Kullanıcı Adı</label>
            <input
              id="username-input"
              autoComplete="username"
              type="text"
              className="form-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email-input">E-posta</label>
            <input
              id="email-input"
              autoComplete="email"
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Şifre</label>
            <input
              id="password-input"
              autoComplete="new-password"
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
             <div style={{ padding: '10px 14px', marginBottom: '16px', color: 'var(--color-danger)', fontSize: '0.875rem' }}>
               <Icon name="alert" /> {error}
             </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Kayıt olunuyor...' : 'Kayıt Ol'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Zaten hesabınız var mı? <Link href="/login" style={{ color: 'var(--color-primary)' }}>Giriş Yap</Link>
          </p>
          <Link href="/" style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}><Icon name="arrow-left" /> Ana sayfaya dön</Link>
        </div>
      </div>
    </main>
  );
}
