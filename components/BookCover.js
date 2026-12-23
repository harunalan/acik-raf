import { coverTone } from '@/lib/storage';

/**
 * Tipografik kitap kapağı.
 * size="lg": başlık ve yazarın yazdığı tam kapak, size="sm": baş harfli küçük kapak.
 */
export default function BookCover({ doc, size = 'lg', className = '' }) {
  const title = doc.title || 'Başlıksız';
  const author = doc.researchers?.map(r => r.name).join(', ') || doc.author;

  return (
    <div className={`cover cover-${size} ${className}`} style={{ backgroundColor: coverTone(doc.coverGradient) }} aria-hidden="true">
      {size === 'lg' ? (
        <>
          {doc.type && <span className="cover-type">{doc.type}</span>}
          <span className="cover-title">{title}</span>
          {author && <span className="cover-author">{author}</span>}
        </>
      ) : (
        title.trim().charAt(0).toLocaleUpperCase('tr-TR')
      )}
    </div>
  );
}
