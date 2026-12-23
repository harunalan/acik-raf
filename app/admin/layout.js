'use client';

import Icon from '@/components/Icon';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AdminLayout({ children }) {
  const [authenticated, setAuthenticated] = useState(null);
  const [username, setUsername] = useState('admin');
  const [weakPassword, setWeakPassword] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/admin/login') return;

    fetch('/api/auth/me')
      .then(res => res.json())
      .then(json => {
        // API returns { success: true, data: { authenticated, username }, meta }
        const payload = json?.data ?? json;
        if (payload?.authenticated && payload.role === 'admin') {
          setWeakPassword(Boolean(payload.weakPassword));
          setAuthenticated(true);
          if (payload.username) setUsername(payload.username);
        } else {
          setAuthenticated(false);
          router.push('/admin/login');
        }
      })
      .catch(() => {
        setAuthenticated(false);
        router.push('/admin/login');
      });
  }, [pathname, router]);

  // Dar ekranda yatay menüde seçili sekmeyi görünür tut
  useEffect(() => {
    if (authenticated) {
      document.querySelector('.admin-nav-item.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }, [pathname, authenticated]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'DELETE' });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_last_activity');
    }
    router.push('/');
  };

  // Inactivity timeout handler (15 minutes)
  useEffect(() => {
    if (pathname === '/admin/login' || !authenticated) return;

    const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes
    
    // Set initial activity timestamp
    if (typeof window !== 'undefined') {
      localStorage.setItem('admin_last_activity', Date.now().toString());
    }

    const updateActivity = () => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('admin_last_activity', Date.now().toString());
      }
    };

    // Add activity listeners
    const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    const checkInterval = setInterval(async () => {
      if (typeof window !== 'undefined') {
        const lastActivityStr = localStorage.getItem('admin_last_activity');
        const lastActivity = lastActivityStr ? parseInt(lastActivityStr, 10) : Date.now();
        const inactiveTime = Date.now() - lastActivity;

        if (inactiveTime >= INACTIVITY_TIMEOUT) {
          clearInterval(checkInterval);
          events.forEach(event => {
            window.removeEventListener(event, updateActivity);
          });
          
          // Auto logout
          await fetch('/api/auth/logout', { method: 'DELETE' });
          localStorage.removeItem('admin_last_activity');
          router.push('/admin/login?reason=inactivity');
        }
      }
    }, 10000); // Check every 10 seconds

    return () => {
      clearInterval(checkInterval);
      events.forEach(event => {
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [pathname, authenticated, router]);

  if (pathname === '/admin/login') {
    return children;
  }

  if (authenticated === null) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-base)' }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!authenticated) return null;

  const navItems = [
    { href: '/admin/dashboard', icon: 'chart', label: 'Dashboard' },
    { href: '/admin/researchers', icon: 'users', label: 'Araştırmacılar' },
    { href: '/admin/upload', icon: 'upload', label: 'Kitap Ekle' },
    { href: '/admin/documents', icon: 'library', label: 'Kitaplar' },
    { href: '/admin/settings', icon: 'settings', label: 'Ayarlar' },
    { href: '/', icon: 'globe', label: 'Siteyi Gör' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <header className="admin-header" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '60px',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-subtle)',
          }}>
            <img src="/logo-small.svg" width="32" height="32" alt="Açık Raf Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Açık Raf</span>
          <span className="admin-optional" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>· Yönetim Paneli</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="admin-optional" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}><Icon name="user" /> {username}</span>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm" id="admin-logout-btn">
            <Icon name="log-out" /> Çıkış
          </button>
        </div>
      </header>

      <aside className="admin-sidebar">
        <nav className="admin-nav">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item ${pathname === item.href ? 'active' : ''}`}
              id={`admin-nav-${item.label.toLowerCase().replace(' ', '-')}`}
            >
              <span className="admin-nav-icon"><Icon name={item.icon} /></span>
              {item.label}
            </Link>
          ))}
          <div className="divider" />
          <button onClick={handleLogout} className="admin-nav-item admin-sidebar-logout" style={{ color: 'var(--color-danger)', cursor: 'pointer' }}>
            <span className="admin-nav-icon"><Icon name="log-out" /></span>
            Çıkış Yap
          </button>
        </nav>
      </aside>

      <main className="admin-main">
        {weakPassword && (
          <div role="alert" style={{
            display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap',
            padding: '12px 16px', marginBottom: '24px',
            border: '1px solid var(--color-warning)', borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)', fontSize: '0.9rem',
          }}>
            <Icon name="alert" /> Varsayılan yönetici şifresini kullanıyorsunuz. Siteyi internete açmadan önce değiştirin.
            <Link href="/admin/settings">Şifreyi değiştir</Link>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
