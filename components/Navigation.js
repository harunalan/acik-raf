'use client';

import { useState, useEffect } from 'react';
import Icon from './Icon';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import MobileNavigation from './MobileNavigation';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(json => {
        const payload = json?.data ?? json;
        if (payload?.authenticated && payload?.role === 'admin') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      })
      .catch(() => {
        setIsAdmin(false);
      });
  }, [pathname]);

  // Menü öğeleri (Desktop)
  const links = [
    { href: '/', label: 'Anasayfa' },
    { href: '/researchers', label: 'Araştırmacılar' },
    { href: '/publications', label: 'Yayımlar' },
    { href: '/search', label: 'Arama' },
    { href: '/about', label: 'Hakkımızda' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-night/90 backdrop-blur-md shadow-md py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            
            {/* SOL: Logo */}
            <div className="flex-shrink-0 flex items-center w-full justify-center lg:w-auto lg:justify-start">
              <Link href="/" className="flex items-center gap-2 group outline-none">
                <span className="flex items-center justify-center w-9 h-9 rounded-full overflow-hidden transform transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shadow-sm border border-line">
                  <img src="/logo-small.svg" width="36" height="36" alt="Açık Raf Logo" className="w-full h-full object-cover" />
                </span>
                <span className="font-serif font-bold text-xl text-ink tracking-tight">
                  Açık Raf
                </span>
              </Link>
            </div>

            {/* ORTA: Navigation Linkleri (Desktop) */}
            <div className="hidden lg:flex items-center justify-center space-x-1 flex-1 px-8">
              {links.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-4 py-2 text-sm font-medium transition-colors duration-300 focus-visible:outline-gold after:content-[''] after:absolute after:left-4 after:right-4 after:bottom-0.5 after:h-px after:bg-gold after:transition-transform after:duration-300
                      ${
                        isActive
                          ? 'text-ink after:scale-x-100'
                          : 'text-ink-soft hover:text-ink after:scale-x-0 hover:after:scale-x-100'
                      }
                    `}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* SAĞ: Yönetici Giriş / Panel (Desktop) */}
            <div className="hidden lg:flex items-center flex-shrink-0">
              <Link
                href={isAdmin ? "/admin/dashboard" : "/admin/login"}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-line-strong text-sm font-medium rounded-full text-ink bg-night/60 hover:border-gold hover:text-gold transition-colors duration-300"
              >
                <Icon name="user" /> {isAdmin ? 'Panel' : 'Yönetici Giriş'}
              </Link>
            </div>

          </div>
        </div>
      </nav>

      {/* MOBİL: Yenilikçi Hilal Menü */}
      <MobileNavigation isAdmin={isAdmin} />
    </>
  );
}
