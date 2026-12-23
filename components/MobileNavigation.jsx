'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function MobileNavigation({ isAdmin }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { 
      label: 'Araştırmacılar', 
      href: '/researchers', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
      ),
      dx: -108,
      dy: -19
    },
    { 
      label: 'Kütüphane', 
      href: '/library', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4 1.253"/>
        </svg>
      ),
      dx: -71,
      dy: -84
    },
    { 
      label: 'Anasayfa', 
      href: '/', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>
      ),
      dx: 0,
      dy: -110
    },
    { 
      label: 'Yayınlar', 
      href: '/publications', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
      ),
      dx: 71,
      dy: -84
    },
    { 
      label: isAdmin ? 'Panel' : 'Giriş', 
      href: isAdmin ? '/admin/dashboard' : '/admin/login', 
      icon: isAdmin ? (
        /* Unlock Icon */
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"/>
        </svg>
      ) : (
        /* Lock Icon */
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zM12 11V7a4 4 0 00-8 0v4h8z"/>
        </svg>
      ),
      dx: 108,
      dy: -19
    }
  ];

  return (
    <div className="lg:hidden">
      {/* Background Dim Overlay with Blur */}
      <div 
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-[990] bg-black/60 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto backdrop-blur-[2px]' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Navigation Container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[995] w-80 h-40 flex items-end justify-center pointer-events-none">
        
        {/* Crescent Menu Items */}
        {menuItems.map((item, index) => {
          const transformStyle = isOpen
            ? `translate(calc(-50% + ${item.dx}px), calc(-50% + ${item.dy}px)) scale(1)`
            : 'translate(-50%, -50%) scale(0)';
            
          return (
            <Link
              key={index}
              href={item.href}
              onClick={() => setIsOpen(false)}
              tabIndex={isOpen ? 0 : -1}
              aria-hidden={!isOpen}
              className="absolute left-1/2 top-1/2 flex flex-col items-center justify-center gap-1 group pointer-events-auto transition-all duration-300"
              style={{
                transform: transformStyle,
                transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
                transitionDelay: isOpen ? `${index * 40}ms` : '0ms',
                zIndex: 1000 - index
              }}
            >
              {/* Circular Icon Container (Site Colors Theme) */}
              <div className="w-12 h-12 rounded-full bg-night/90 border border-line text-ink-soft flex items-center justify-center shadow-lg backdrop-blur-md active:scale-95 group-hover:scale-110 group-hover:bg-gold group-hover:border-gold group-hover:text-night transition-all duration-200">
                {item.icon}
              </div>
              {/* Text Label */}
              <span className="text-[10px] font-bold text-ink-soft tracking-wide uppercase transition-colors group-hover:text-gold">
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Center Toggle Trigger Button (Sage Green Glow Theme) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-gradient-to-tr from-gold to-gold-dark text-night flex items-center justify-center shadow-[0_0_20px_rgba(217,174,98,0.5)] hover:shadow-[0_0_28px_rgba(217,174,98,0.8)] z-[1010] cursor-pointer pointer-events-auto transform active:scale-95 transition-all duration-300"
          style={{
            transform: `translateX(-50%) rotate(${isOpen ? '135deg' : '0deg'})`,
          }}
          aria-label={isOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={isOpen}
        >
          {isOpen ? (
            /* X Icon */
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          ) : (
            /* Hamburger Icon */
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          )}
        </button>

      </div>
    </div>
  );
}
