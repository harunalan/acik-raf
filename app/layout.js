import "./globals.css";
import { Inter, Playfair_Display } from 'next/font/google';

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin', 'latin-ext'], variable: '--font-playfair', display: 'swap' });

export const metadata = {
  title: 'Açık Raf · Dijital Akademik Doküman Arşivi',
  description: 'Akademik kitap, makale ve tezleri arayın, kitap görünümünde okuyun ve indirin.',
  keywords: 'dijital kütüphane, kitap oku, online kitap, dijital arşiv, açık raf',
  openGraph: {
    title: 'Açık Raf · Dijital Akademik Doküman Arşivi',
    description: 'Akademik kitap, makale ve tezleri arayın, kitap görünümünde okuyun ve indirin.',
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#0D0C0A',
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
