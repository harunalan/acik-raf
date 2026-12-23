import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import Link from 'next/link';
import LikeButton from '@/components/LikeButton';
import { prisma } from '@/lib/prisma';
import Navigation from '@/components/Navigation';

export const revalidate = 0; // Dynamic rendering

export default async function DocumentDetailPage({ params }) {
  const { id } = await params;

  // Fetch document with relations
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      researchers: {
        include: {
          institution: true
        }
      },
      category: true,
      publisher: true,
      journal: true,
      keywords: true,
    }
  });

  if (!doc) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-night pt-24 pb-12 flex flex-col items-center justify-center text-center px-4">
          <div className="bg-panel rounded-3xl p-8 border border-line shadow-xl max-w-md w-full">
            <span className="text-6xl mb-4 block"><Icon name="search" /></span>
            <h1 className="text-2xl font-serif font-bold text-ink mb-2">Belge Bulunamadı</h1>
            <p className="text-ink-soft text-sm mb-6">Aradığınız döküman sistemde mevcut değil veya kaldırılmış olabilir.</p>
            <Link href="/library" className="btn btn-primary inline-flex items-center justify-center w-full py-3 rounded-xl no-underline">
              <Icon name="library" /> Kütüphaneye Dön
            </Link>
          </div>
        </div>
      </>
    );
  }

  // Görüntülenmeyi artır ve benzer yayınları aynı anda getir
  const [, relatedDocs] = await Promise.all([
    prisma.document.update({
      where: { id },
      data: { views: { increment: 1 } }
    }).catch(err => console.error("Increment views error:", err)),
    doc.categoryId
      ? prisma.document.findMany({
          where: {
            categoryId: doc.categoryId,
            id: { not: id }
          },
          include: { researchers: true },
          take: 3,
          orderBy: { views: 'desc' }
        })
      : [],
  ]);

  const authors = doc.researchers?.map(r => r.title ? `${r.title} ${r.name}` : r.name).join(', ') || 'Belirtilmemiş';
  const pubYear = new Date(doc.publishDate).getFullYear();

  return (
    <>
      <Navigation />
      
      <main className="min-h-screen bg-night pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-ink-mute mb-6">
            <Link href="/" className="hover:text-gold transition-colors no-underline">Ana Sayfa</Link>
            <span>/</span>
            <Link href="/library" className="hover:text-gold transition-colors no-underline">Kütüphane</Link>
            <span>/</span>
            <span className="text-ink-soft truncate max-w-xs">{doc.title}</span>
          </nav>

          {/* Main Book Card */}
          <div className="bg-panel rounded-3xl border border-line shadow-xl overflow-hidden mb-8">
            <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-8">
              
              {/* Left: Book Cover preview */}
              <div className="flex flex-col items-center gap-4 flex-shrink-0 self-center md:self-start">
                <BookCover doc={doc} className="w-48" />
                
                {/* Stats & Like badges */}
                <div className="flex flex-col items-center gap-2 w-full">
                  <div className="flex items-center justify-center gap-4 text-xs text-ink-soft bg-raised px-4 py-2 w-full rounded-xl border border-line">
                    <span title="Görüntülenme"><Icon name="eye" /> {doc.views.toLocaleString('tr-TR')}</span>
                    <span title="İndirme"><Icon name="download" /> {doc.downloads.toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="w-full">
                    <LikeButton docId={doc.id} initialLikes={doc.likes} />
                  </div>
                </div>
              </div>

              {/* Right: Book Details */}
              <div className="flex-1">
                {/* Tags */}
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  {doc.category?.name && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold bg-gold/10 px-3 py-1 rounded-full">
                      {doc.category.name}
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-ink-mute bg-raised px-3 py-1 rounded-full uppercase tracking-wider">
                    {doc.type}
                  </span>
                  <span className="text-[10px] font-bold text-ink-mute bg-raised px-3 py-1 rounded-full font-medium">
                    {pubYear}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-ink leading-snug mb-2">
                  {doc.title}
                </h1>
                {doc.subtitle && (
                  <p className="text-base text-ink-soft italic mb-4">{doc.subtitle}</p>
                )}

                <div className="space-y-3 mb-6 text-sm text-ink-soft">
                  <p>
                    <span className="font-semibold text-ink"><Icon name="user" /> Yazar(lar):</span>{' '}
                    {doc.researchers?.length > 0 ? (
                      doc.researchers.map((r, i) => (
                        <span key={r.id}>
                          <Link href={`/researchers/${r.slug}`} className="text-gold hover:underline font-medium no-underline">
                            {r.title ? `${r.title} ${r.name}` : r.name}
                          </Link>
                          {i < doc.researchers.length - 1 ? ', ' : ''}
                        </span>
                      ))
                    ) : (
                      'Belirtilmemiş'
                    )}
                  </p>
                  
                  {doc.abstract && (
                    <div className="mt-4 p-4 bg-raised border border-line rounded-2xl text-xs sm:text-sm leading-relaxed text-ink-soft font-serif">
                      <p className="font-sans font-bold text-ink mb-2">Özet / Açıklama</p>
                      {doc.abstract}
                    </div>
                  )}
                </div>

                {/* The 3 Main Buttons requested by user */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-line">
                  <Link
                    href={`/document/${doc.id}/pdf`}
                    className="flex items-center justify-center gap-2 bg-gold hover:bg-gold-light text-night text-sm font-semibold py-3 px-4 rounded-xl transition-all shadow-sm active:scale-[0.98] no-underline"
                  >
                    <Icon name="file" /> PDF Olarak Oku
                  </Link>
                  <Link
                    href={`/document/${doc.id}/book`}
                    className="flex items-center justify-center gap-2 bg-gold hover:bg-gold-light text-night text-sm font-semibold py-3 px-4 rounded-xl transition-all shadow-sm active:scale-[0.98] no-underline"
                  >
                    <Icon name="book-open" /> Kitap Olarak Oku
                  </Link>
                  <a
                    href={`/api/document/download/${doc.id}`}
                    className="flex items-center justify-center gap-2 bg-panel hover:bg-raised border border-line text-ink text-sm font-semibold py-3 px-4 rounded-xl transition-all active:scale-[0.98] no-underline"
                  >
                    <Icon name="download" /> PDF İndir
                  </a>
                </div>

              </div>

            </div>
          </div>

          {/* Grid Layout: Detailed metadata & Similar items */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Left: Detailed Metadata */}
            <div className="md:col-span-2 bg-panel rounded-3xl border border-line p-6 shadow-md">
              <h2 className="text-xl sm:text-2xl font-bold text-ink mb-4 pb-2 border-b border-line">Künye & Detaylar</h2>
              
              <table className="w-full text-xs sm:text-sm">
                <tbody className="divide-y divide-line">
                  {[
                    { label: 'Yayın Türü', value: doc.type },
                    { label: 'Yayın Tarihi', value: new Date(doc.publishDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) },
                    { label: 'Kategori', value: doc.category?.name },
                    { label: 'Dil', value: doc.language === 'tr' ? 'Türkçe' : doc.language === 'en' ? 'İngilizce' : doc.language.toUpperCase() },
                    { label: 'Sayfa Sayısı', value: doc.pages > 0 ? `${doc.pages} sayfa` : null },
                    { label: 'Dosya Boyutu', value: doc.fileSize },
                    { label: 'DOI', value: doc.doi, link: doc.doi ? `https://doi.org/${doc.doi}` : null },
                    { label: 'ISBN', value: doc.isbn },
                    { label: 'ISSN', value: doc.issn },
                    { label: 'Hacim', value: doc.volume ? `Cilt ${doc.volume}` : null },
                    { label: 'Sayı', value: doc.issue ? `Sayı ${doc.issue}` : null },
                    { label: 'Sayfa Aralığı', value: doc.pageRange },
                    { label: 'Dergi', value: doc.journal?.name },
                    { label: 'Yayıncı', value: doc.publisher?.name },
                    { label: 'Lisans', value: doc.licenseType },
                  ].filter(r => r.value).map(({ label, value, link }) => (
                    <tr key={label}>
                      <td className="py-2.5 font-medium text-ink-soft w-36 sm:w-44">{label}</td>
                      <td className="py-2.5 text-ink font-medium">
                        {link ? (
                          <a href={link} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline break-all">
                            {value}
                          </a>
                        ) : value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Right: Author / Researcher and Similar items */}
            <div className="space-y-6">
              
              {/* Yayımlayan Araştırmacı Kutusu */}
              <div className="bg-panel rounded-3xl border border-line p-6 shadow-md">
                <h2 className="font-bold text-ink text-xs mb-4 pb-2 border-b border-line uppercase tracking-wider">Yazar / Araştırmacı</h2>
                <div className="space-y-4">
                  {doc.researchers?.map(r => (
                    <div key={r.id} className="flex items-center gap-4">
                      {/* Profil Fotoğrafı */}
                      {r.photo ? (
                        <img 
                          src={r.photo} 
                          alt={r.name} 
                          className="w-12 h-12 rounded-full object-cover border border-gold/20 shadow-sm"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center text-night text-sm font-bold shadow-sm">
                          {(() => {
                            const parts = r.name?.trim().split(/\s+/) || [];
                            if (parts.length === 0) return '?';
                            if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
                            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
                          })()}
                        </div>
                      )}
                      
                      <div className="min-w-0 flex-1">
                        <h3 className="font-sans font-semibold text-ink text-sm truncate leading-tight">
                          {r.title ? `${r.title} ${r.name}` : r.name}
                        </h3>
                        {r.institution?.name && (
                          <p className="text-xs text-ink-soft truncate mt-1 font-medium">
                            {r.institution.name}
                          </p>
                        )}
                      </div>

                      <Link 
                        href={`/researchers/${r.slug}`}
                        className="w-9 h-9 rounded-xl bg-raised hover:bg-gold/10 text-ink-soft hover:text-gold flex items-center justify-center border border-line transition-colors no-underline text-base"
                        title="Profili Görüntüle"
                        aria-label={`${r.name} profilini görüntüle`}
                      >
                        <Icon name="user" />
                      </Link>
                    </div>
                  ))}
                  {(!doc.researchers || doc.researchers.length === 0) && (
                    <p className="text-xs text-ink-mute">Belirtilmemiş</p>
                  )}
                </div>
              </div>

              {/* Benzer Yayınlar */}
              <div className="bg-panel rounded-3xl border border-line p-6 shadow-md">
                <h2 className="font-bold text-ink text-xs mb-4 pb-2 border-b border-line uppercase tracking-wider">Benzer Yayınlar</h2>
                {relatedDocs.length > 0 ? (
                  <div className="space-y-4">
                    {relatedDocs.map(item => (
                      <Link 
                        key={item.id} 
                        href={`/document/${item.id}`}
                        className="flex items-center gap-3 group no-underline"
                      >
                        <BookCover doc={item} size="sm" className="w-10" />
                        <div className="min-w-0">
                          <h3 className="font-sans text-xs font-semibold text-ink group-hover:text-gold transition-colors truncate mb-0.5">
                            {item.title}
                          </h3>
                          <p className="text-[10px] text-ink-mute truncate">
                            {item.researchers?.map(r => r.name).join(', ') || 'Bilinmeyen Yazar'}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-mute">Benzer yayın bulunamadı.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      </main>
    </>
  );
}
