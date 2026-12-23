'use client';

import React, { forwardRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const HTMLFlipBook = dynamic(() => import('react-pageflip'), { ssr: false });

const BookViewer = forwardRef(({ pages, scale = 1.0, onFlip, width = 450, height = 600 }, ref) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!pages || pages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-raised text-gray-500 text-sm">
        Sayfalar hazırlanıyor...
      </div>
    );
  }

  // Calculate scaled sizes for mobile and desktop viewports
  const calculatedWidth = isMobile ? Math.min(window.innerWidth - 48, 360) : width;
  const calculatedHeight = isMobile ? Math.min((window.innerWidth - 48) * 1.35, 485) : height;

  return (
    <div className="flex-1 min-h-0 bg-raised overflow-auto flex items-center justify-center p-6 relative">
      <div 
        className="shadow-2xl rounded-lg overflow-hidden"
        style={{ 
          transform: `scale(${scale})`, 
          transformOrigin: 'center center', 
          transition: 'transform 0.2s ease' 
        }}
      >
        <HTMLFlipBook 
          ref={ref}
          width={calculatedWidth} 
          height={calculatedHeight} 
          showCover={!isMobile} 
          maxShadowOpacity={0.4} 
          className="book-canvas"
          onFlip={onFlip}
          size="fixed"
          display={isMobile ? "single" : "double"}
        >
          {pages.map((src, i) => (
            <div 
              key={i} 
              className="bg-white shadow-inner flex flex-col justify-between relative border border-gray-100 p-4" 
              style={{ width: '100%', height: '100%' }}
            >
              <div className="flex-1 flex items-center justify-center min-h-0">
                {src ? (
                  <img 
                    src={src} 
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
                    alt={`Sayfa ${i + 1}`} 
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-8 h-8 border-4 border-[#708C74] border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-gray-400">Yükleniyor...</span>
                  </div>
                )}
              </div>
              <div className="text-center text-[10px] text-gray-400 font-serif mt-2 border-t border-gray-50 pt-2 flex justify-between px-2">
                <span>Açık Raf</span>
                <span>{i + 1} / {pages.length}</span>
              </div>
            </div>
          ))}
        </HTMLFlipBook>
      </div>
    </div>
  );
});

BookViewer.displayName = 'BookViewer';
export default BookViewer;
