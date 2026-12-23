'use client';

import Icon from '@/components/Icon';
import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';

const subscribeEmpty = () => () => {};

export default function ClientPdfPage({ doc }) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Android tarayıcıları PDF'yi sayfa içinde gösteremez
  const canEmbedPdf = useSyncExternalStore(
    subscribeEmpty,
    () => navigator.pdfViewerEnabled !== false,
    () => true
  );

  useEffect(() => {
    const handleFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreen);
    return () => document.removeEventListener('fullscreenchange', handleFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const authors = doc.researchers?.map(r => r.name).join(', ') || doc.author || 'Bilinmeyen Yazar';

  return (
    <div className="fixed inset-0 bg-night z-[100] flex flex-col font-sans select-none overflow-hidden text-slate-100">
      
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 bg-panel px-4 sm:px-5 py-2 sm:py-3 border-b border-raised/80 flex-shrink-0">
        
        {/* Left Side: Back & Info */}
        <div className="flex items-center gap-3 min-w-0 self-start sm:self-center">
          <Link 
            href={`/document/${doc.id}`}
            aria-label="Kitap sayfasına dön"
            className="flex items-center justify-center w-10 h-10 flex-shrink-0 rounded-xl bg-raised border border-line-strong hover:bg-gold/20 hover:border-gold transition-all text-sm text-white no-underline font-semibold"
          >
            <Icon name="arrow-left" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-bold truncate text-ink">{doc.title}</h1>
            <p className="text-[10px] text-ink-mute mt-0.5">{authors}</p>
          </div>
        </div>

        {/* Right Side: Fullscreen & Mode swap */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
          <Link
            href={`/document/${doc.id}/book`}
            className="text-xs font-semibold px-4 py-2.5 sm:py-2 bg-gold hover:bg-gold-light rounded-xl transition-colors no-underline text-night shadow-sm"
          >
            <Icon name="book-open" /> Kitap Görünümü
          </Link>
          <button
            onClick={toggleFullscreen}
            className="text-xs font-semibold px-4 py-2.5 sm:py-2 bg-raised border border-line-strong hover:bg-gold/20 hover:border-gold rounded-xl transition-all text-white"
          >
            {isFullscreen ? 'Pencere' : 'Tam Ekran'}
          </button>
        </div>

      </div>

      {/* Native PDF Frame Container */}
      <div className="flex-1 relative bg-night">
        {canEmbedPdf ? (
          <object 
            data={`${doc.pdfUrl}#toolbar=1`} 
            type="application/pdf" 
            className="w-full h-full"
          >
            <iframe 
              src={`${doc.pdfUrl}#toolbar=1`} 
              className="w-full h-full border-0 bg-night" 
              title={doc.title}
            />
          </object>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
            <Icon name="file" className="text-4xl text-gold" />
            <p className="text-sm text-ink-soft max-w-xs">Tarayıcınız PDF dosyasını sayfa içinde gösteremiyor. Kitap görünümünde okuyabilir veya dosyayı açabilirsiniz.</p>
            <Link href={`/document/${doc.id}/book`} className="btn btn-primary"><Icon name="book-open" /> Kitap Olarak Oku</Link>
            <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><Icon name="download" /> PDF Dosyasını Aç</a>
          </div>
        )}
      </div>

    </div>
  );
}
