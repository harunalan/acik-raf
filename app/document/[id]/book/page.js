import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ClientBookPage from './ClientBookPage';

export const revalidate = 0; // Dynamic rendering

export default async function standaloneBookPage({ params }) {
  const { id } = await params;

  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      researchers: true
    }
  });

  if (!doc) {
    return (
      <div style={{
        background: 'var(--bg-base)',
        color: '#fff',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'sans-serif'
      }}>
        <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Belge Bulunamadı / Document not found</p>
        <Link href="/library" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>Kütüphaneye Dön</Link>
      </div>
    );
  }

  return <ClientBookPage doc={doc} />;
}
