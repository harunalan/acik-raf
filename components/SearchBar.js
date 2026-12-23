'use client';

import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDocuments } from '@/hooks/useDocuments';

/**
 * SearchBar bileşeni
 * @param {object[]} [docs] - Opsiyonel: dışarıdan veri geçilebilir (gereksiz fetch önler)
 * @param {string} [initialValue]
 * @param {function} [onSearch]
 * @param {boolean} [large]
 */
export default function SearchBar({ docs: docsProp, initialValue = '', onSearch, large = false }) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const router = useRouter();

  // Dışarıdan docs geliyorsa hook'u çağırma (gereksiz fetch önlenir)
  // Gelmiyorsa shared cache'den al (yeni fetch yapmaz, cache doluysa anında döner)
  const { docs: hookDocs } = useDocuments();
  const docs = docsProp ?? hookDocs;

  // Fuse.js yalnızca kullanıcı aramaya başlayınca yüklenir; indeks docs değişene kadar saklanır
  const fuseCache = useRef({ docs: null, fuse: null });
  const searchId = useRef(0);

  const getFuse = async () => {
    const { default: Fuse } = await import('fuse.js');
    if (fuseCache.current.docs !== docs) {
      fuseCache.current = {
        docs,
        fuse: new Fuse(docs, {
          keys: ['title', 'author', 'category', 'tags'],
          threshold: 0.35,
          minMatchCharLength: 2,
        }),
      };
    }
    return fuseCache.current.fuse;
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = async (val) => {
    const id = ++searchId.current;
    setQuery(val);
    if (onSearch) onSearch(val);

    if (val.length <= 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const fuse = await getFuse();
    if (id !== searchId.current) return; // Daha yeni bir arama başladı
    const results = fuse.search(val, { limit: 5 });
    setSuggestions(results.map(r => r.item));
    setShowSuggestions(results.length > 0);
  };

  const handleSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!query.trim()) return;
    searchId.current++;
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleSuggestionClick = (doc) => {
    setShowSuggestions(false);
    router.push(`/document/${doc.id}`);
  };

  return (
    <div className="search-wrapper" ref={wrapperRef} style={large ? { maxWidth: '800px' } : {}}>
      <form onSubmit={handleSubmit}>
        <div className="search-bar" style={large ? { padding: '10px 10px 10px 24px', borderRadius: '20px' } : {}}>
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            aria-label="Kitap ara"
            placeholder={large ? 'Bilgi dünyasında arama yap...' : 'Ara...'}
            value={query}
            onChange={e => handleInputChange(e.target.value)}
            onFocus={() => query.length > 1 && suggestions.length > 0 && setShowSuggestions(true)}
            id="main-search-input"
            autoComplete="off"
            style={large ? { fontSize: '1.05rem' } : {}}
          />
          <button
            type="submit"
            className={`btn btn-primary search-btn ${large ? 'btn-lg' : 'btn-sm'}`}
            style={large ? { paddingLeft: '32px', paddingRight: '32px' } : {}}
            id="search-submit-btn"
          >
            {large ? 'Ara' : 'Ara'}
          </button>
        </div>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <div className="search-suggestions">
          {suggestions.map(doc => (
            <div
              key={doc.id}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(doc)}
            >
              <BookCover doc={doc} size="sm" className="w-8" />
              <div className="suggestion-text">
                <div className="suggestion-title">{doc.title}</div>
                <div className="suggestion-author">{doc.author} · {doc.category}</div>
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}><Icon name="arrow-right" /></span>
            </div>
          ))}
          <div
            className="suggestion-item"
            onClick={handleSubmit}
            style={{ borderTop: '1px solid var(--border-subtle)', justifyContent: 'center', color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}
          >
            &quot;{query}&quot; için tüm sonuçları gör <Icon name="arrow-right" />
          </div>
        </div>
      )}
    </div>
  );
}
