import Link from 'next/link';
import BookCover from './BookCover';
import Icon from './Icon';

export default function BookCard({ doc, index = 0 }) {
  const researchers = doc.researchers || [];
  const authorText = researchers.length > 0
    ? researchers.map(r => r.name).join(', ')
    : (doc.author || 'Bilinmeyen Yazar');
  const categoryName = doc.category?.name || doc.category || 'Genel';

  return (
    <Link
      href={`/document/${doc.id}`}
      className="book-card"
      id={`book-card-${doc.id}`}
      style={{ animationDelay: `${Math.min(index * 0.05, 0.4)}s` }}
    >
      <div className="book-stage">
        <BookCover doc={doc} />
      </div>

      <div className="book-info">
        <span className="book-category">
          {categoryName}
          {doc.publishDate && ` · ${new Date(doc.publishDate).getFullYear()}`}
        </span>
        <h2 className="book-title" title={doc.title}>{doc.title}</h2>
        <p className="book-author" title={authorText}>{authorText}</p>

        <div className="book-meta">
          <span title="Görüntülenme"><Icon name="eye" /> {(doc.views || 0).toLocaleString('tr-TR')}</span>
          <span title="Beğeni"><Icon name="heart" /> {(doc.likes || 0).toLocaleString('tr-TR')}</span>
          {doc.pages > 0 && <span className="book-pages">{doc.pages} sayfa</span>}
        </div>
      </div>
    </Link>
  );
}
