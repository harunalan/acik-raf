'use client';

import Icon from '@/components/Icon';
import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Script from 'next/script';

const BookViewer = dynamic(() => import('@/components/BookViewer'), {
  ssr: false,
  loading: () => <div className="flex-1 flex items-center justify-center bg-night text-slate-400 text-sm">Okuyucu Yükleniyor...</div>
});

export default function ClientBookPage({ doc }) {
  const [pdf, setPdf] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState(null);

  // Book reader state
  const bookRef = useRef(null);
  const canvasRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.0);

  // Book mode page conversion state
  const [bookPages, setBookPages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreen);
    return () => document.removeEventListener('fullscreenchange', handleFullscreen);
  }, []);

  const loadPDF = useCallback(async () => {
    if (!doc?.pdfUrl || typeof window === 'undefined' || !window.pdfjsLib) return;
    try {
      setLoading(true);
      const loadingTask = window.pdfjsLib.getDocument(doc.pdfUrl);
      const loadedPdf = await loadingTask.promise;
      setPdf(loadedPdf);
      setBookPages(Array(loadedPdf.numPages).fill(null));
      setTotalPages(loadedPdf.numPages);
      setLoading(false);
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError('Belge yüklenemedi.');
      setLoading(false);
    }
  }, [doc.pdfUrl]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let timer = null;
    const checkAndLoad = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        loadPDF();
      } else {
        timer = setTimeout(checkAndLoad, 50);
      }
    };
    checkAndLoad();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loadPDF]);

  // Stable parent page rendering queue
  useEffect(() => {
    if (!pdf || bookPages.length === 0) return;

    let active = true;
    let renderTask = null;

    const renderVisiblePages = async () => {
      const renderRange = 3; // Render current page +/- 3 pages
      const indicesToRender = [];
      
      for (let i = 0; i < pdf.numPages; i++) {
        const isNear = Math.abs(i + 1 - currentPage) <= renderRange;
        if (isNear && bookPages[i] === null) {
          indicesToRender.push(i);
        }
      }

      if (indicesToRender.length === 0) return;

      // Render the first null page in range
      const index = indicesToRender[0];
      try {
        const page = await pdf.getPage(index + 1);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;

        if (active) {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setBookPages(prev => {
            const next = [...prev];
            next[index] = dataUrl;
            return next;
          });
        }
      } catch (err) {
        if (err.name !== 'RenderingCancelledException') {
          console.error('Error rendering page:', err);
        }
      }
    };

    renderVisiblePages();

    return () => {
      active = false;
      if (renderTask) renderTask.cancel();
    };
  }, [pdf, currentPage, bookPages]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const zoomIn = () => setScale(s => Math.min(2.0, s + 0.1));
  const zoomOut = () => setScale(s => Math.max(0.8, s - 0.1));
  const prevPage = () => {
    bookRef.current?.pageFlip()?.flipPrev();
  };
  const nextPage = () => {
    bookRef.current?.pageFlip()?.flipNext();
  };
  const onFlip = (e) => {
    setCurrentPage(e.data + 1);
  };

  const authors = doc.researchers?.map(r => r.name).join(', ') || doc.author || 'Bilinmeyen Yazar';

  return (
    <div className="fixed inset-0 bg-night z-[100] flex flex-col font-sans select-none overflow-hidden text-slate-100">
      
      {/* pdf.js yalnızca kitap görünümünde yüklenir */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
        strategy="afterInteractive"
        onError={() => { setError('Okuyucu yüklenemedi. İnternet bağlantınızı kontrol edin.'); setLoading(false); }}
      />

      {/* Hidden rendering canvas outside FlipBook DOM manipulation */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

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

        {/* Center: Pagination & Zoom */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-ink-mute">
              <div className="w-3.5 h-3.5 border-2 border-line border-t-transparent rounded-full animate-spin" />
              <span>Belge Yükleniyor...</span>
            </div>
          ) : (
            <>
              {/* Zoom */}
              <div className="bg-raised/50 border border-line-strong rounded-xl p-1 flex items-center gap-1">
                <button 
                  aria-label="Uzaklaştır"
                  onClick={zoomOut} 
                  disabled={scale <= 0.8} 
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center hover:bg-gold/20 disabled:opacity-20 transition-all text-white"
                >
                  <Icon name="minus" />
                </button>
                <span className="text-xs text-ink-mute font-semibold min-w-[44px] text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button 
                  aria-label="Yakınlaştır"
                  onClick={zoomIn} 
                  disabled={scale >= 2.0} 
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center hover:bg-gold/20 disabled:opacity-20 transition-all text-white"
                >
                  <Icon name="plus" />
                </button>
              </div>

              {/* Page buttons */}
              <div className="bg-raised/50 border border-line-strong rounded-xl p-1 flex items-center gap-1">
                <button 
                  aria-label="Önceki sayfa"
                  onClick={prevPage} 
                  disabled={currentPage <= 1} 
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center hover:bg-gold/20 disabled:opacity-20 transition-all text-white"
                >
                  <Icon name="chevron-left" />
                </button>
                <span className="text-xs text-ink-mute font-bold min-w-[56px] text-center">
                  {currentPage} / {totalPages || '-'}
                </span>
                <button 
                  aria-label="Sonraki sayfa"
                  onClick={nextPage} 
                  disabled={currentPage >= totalPages || totalPages === 0} 
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center hover:bg-gold/20 disabled:opacity-20 transition-all text-white"
                >
                  <Icon name="chevron-right" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right Side: Fullscreen & Mode swap */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
          <Link
            href={`/document/${doc.id}/pdf`}
            className="text-xs font-semibold px-4 py-2.5 sm:py-2 bg-raised border border-line-strong hover:bg-gold/20 hover:border-gold rounded-xl transition-all no-underline text-white shadow-sm"
          >
            <Icon name="file" /> PDF Görünümü
          </Link>
          <button
            onClick={toggleFullscreen}
            className="text-xs font-semibold px-4 py-2.5 sm:py-2 bg-raised border border-line-strong hover:bg-gold/20 hover:border-gold rounded-xl transition-all text-white"
          >
            {isFullscreen ? 'Pencere' : 'Tam Ekran'}
          </button>
        </div>

      </div>

      {/* Book Frame */}
      {error ? (
        <div className="flex-1 flex items-center justify-center text-red-400 text-sm">
          {error}
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-night">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 border-4 border-line rounded-full" />
            <div className="absolute inset-0 border-4 border-gold border-t-transparent rounded-full animate-spin" />
          </div>
          <div className="text-center">
            <h3 className="font-bold text-ink text-sm">Belge Yükleniyor</h3>
          </div>
        </div>
      ) : (
        <div className="flex-1 relative flex min-h-0 bg-night">
          
          {/* Floating Left Button */}
          {currentPage > 1 && (
            <button 
              onClick={prevPage}
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-raised/80 hover:bg-gold/80 text-white flex items-center justify-center text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all z-50 border border-white/10"
              title="Önceki Sayfa"
            >
              <Icon name="chevron-left" />
            </button>
          )}

          {/* Floating Right Button */}
          {currentPage < totalPages && (
            <button 
              onClick={nextPage}
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-raised/80 hover:bg-gold/80 text-white flex items-center justify-center text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all z-50 border border-white/10"
              title="Sonraki Sayfa"
            >
              <Icon name="chevron-right" />
            </button>
          )}

          <BookViewer 
            ref={bookRef} 
            pages={bookPages} 
            currentPage={currentPage}
            scale={scale} 
            onFlip={onFlip} 
          />
        </div>
      )}

    </div>
  );
}
