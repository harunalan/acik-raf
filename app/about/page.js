import Icon from '@/components/Icon';
import Navigation from '@/components/Navigation';
import Link from 'next/link';

export const metadata = {
  title: 'Hakkımızda · Açık Raf',
  description: 'Açık Raf projesi hakkında bilgi alın. Misyonumuz, vizyonumuz ve ekibimizi keşfedin.',
};

const FEATURES = [
  {
    icon: 'library',
    title: 'Kapsamlı Arşiv',
    desc: 'Binlerce akademik makale, tez ve araştırma raporu tek bir platformda.',
  },
  {
    icon: 'flask',
    title: 'Araştırmacı Profilleri',
    desc: 'Alanında uzman akademisyenlerin detaylı profilleri ve yayın listeleri.',
  },
  {
    icon: 'chart',
    title: 'İstatistik Takibi',
    desc: 'Yayınların gerçek zamanlı görüntülenme, indirme ve beğeni istatistikleri.',
  },
  {
    icon: 'search',
    title: 'Gelişmiş Arama',
    desc: 'Başlık, yazar, kategori ve anahtar kelime bazlı güçlü arama sistemi.',
  },
  {
    icon: 'book-open',
    title: 'Kitap Görünümü',
    desc: 'PDF dosyalarını sayfa çevirme efektiyle gerçek bir kitap gibi okuyun.',
  },
  {
    icon: 'lock',
    title: 'Güvenli Erişim',
    desc: 'JWT tabanlı kimlik doğrulama ile güvenli kullanıcı hesapları.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Navigation />

      <main>
      {/* Hero */}
      <section className="page-hero pt-28 pb-20 border-b border-line">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-block px-3 py-1 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest rounded-full mb-4">
            Platform Hakkında
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-ink leading-tight mb-6">
            Bilgiye Açık Kapı,<br />
            <span className="text-gold">Açık Raf</span>
          </h1>
          <p className="text-lg text-ink-soft leading-relaxed max-w-2xl mx-auto">
            Açık Raf; araştırmacıların, akademisyenlerin ve bilgi meraklılarının buluştuğu,
            açık erişim ilkesiyle yönetilen modern bir akademik yayın platformudur.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mission */}
            <div className="bg-gradient-to-br from-night to-panel rounded-3xl p-8 border border-line">
              <div className="w-12 h-12 bg-gold rounded-2xl flex items-center justify-center text-2xl mb-5 text-night">
                <Icon name="target" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-ink mb-4">Misyon</h2>
              <p className="text-ink-soft leading-relaxed">
                Akademik bilginin sınır tanımadan paylaşılmasını sağlamak, araştırmacılar ile
                okuyucular arasında köprü kurarak bilimin topluma ulaşmasına katkıda bulunmak.
                Her yayının doğru kişiye, doğru zamanda ulaşmasını hedefliyoruz.
              </p>
            </div>

            {/* Vision */}
            <div className="bg-gradient-to-br from-night to-panel rounded-3xl p-8 border border-line">
              <div className="w-12 h-12 bg-raised rounded-2xl flex items-center justify-center text-2xl mb-5 text-white">
                <Icon name="compass" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-ink mb-4">Vizyon</h2>
              <p className="text-ink-soft leading-relaxed">
                Türkiye&apos;nin en kapsamlı ve kullanıcı dostu akademik arşiv platformu olmak;
                açık erişim ilkesiyle bilimi demokratikleştirmek ve her seviyeden okuyucuya
                güvenilir akademik kaynak sunmak.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Amaç */}
      <section className="py-16 bg-gradient-to-b from-night to-night">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-serif font-bold text-ink mb-6">Proje Amacı</h2>
          <p className="text-ink-soft leading-relaxed text-lg mb-6">
            Açık Raf, akademik yayınların dijital ortamda erişilebilir, aranabilir ve ölçülebilir
            biçimde sunulması amacıyla geliştirilmiştir. Sistem;
          </p>
          <ul className="text-left space-y-3 max-w-xl mx-auto">
            {[
              'Araştırmacı profillerini ve yayın listelerini merkezi olarak yönetir',
              'Her yayının görüntülenme, indirme ve beğeni istatistiklerini takip eder',
              'Okuyuculara PDF ve kitap görünümü sunar',
              'Gelişmiş filtreleme ve arama ile içeriğe hızlı erişim sağlar',
              'Güvenli kullanıcı hesapları ile kişiselleştirilmiş deneyim sunar',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-ink-soft text-sm">
                <span className="text-gold font-bold mt-0.5 flex-shrink-0"><Icon name="check" /></span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-night">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold text-ink mb-3">Özellikler</h2>
            <p className="text-ink-soft">Platformun sunduğu temel imkânlar</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="bg-panel rounded-2xl border border-line p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                <div className="icon-tile"><Icon name={f.icon} /></div>
                <h3 className="text-base font-bold text-ink mb-2">{f.title}</h3>
                <p className="text-sm text-ink-soft leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-panel border border-line-strong rounded-3xl p-12 text-ink shadow-lg">
            <h2 className="text-3xl font-serif font-bold mb-4 text-white">Keşfetmeye Başlayın</h2>
            <p className="text-white/80 mb-8 max-w-lg mx-auto">
              Binlerce akademik yayına ücretsiz erişin, araştırmacıları keşfedin.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link
                href="/publications"
                className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-night font-semibold px-6 py-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow hover:-translate-y-0.5 no-underline text-sm"
              >
                <Icon name="library" /> Yayımları Gör
              </Link>
              <Link
                href="/researchers"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow hover:-translate-y-0.5 no-underline text-sm border border-white/20"
              >
                <Icon name="flask" /> Araştırmacılar
              </Link>
            </div>
          </div>
        </div>
      </section>

      </main>
      {/* Footer */}
      <footer className="bg-panel border-t border-line py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 flex-wrap">
          <span className="text-sm text-ink-mute">© 2026 Açık Raf · Akademik Yayın Platformu</span>
          <div className="flex gap-6 text-sm text-ink-mute">
            <Link href="/publications" className="hover:text-gold transition-colors">Yayımlar</Link>
            <Link href="/researchers" className="hover:text-gold transition-colors">Araştırmacılar</Link>
            <Link href="/search" className="hover:text-gold transition-colors">Arama</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
