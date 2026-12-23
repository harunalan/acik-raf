import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

function getProxySecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || typeof secret !== 'string' || secret.trim().length === 0) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

/**
 * Next.js 16 Proxy (middleware karşılığı)
 * /admin/* rotalarını server-side JWT doğrulamasıyla korur.
 * Geçersiz, eksik veya secret tanımlanmamış durumlar → /admin/login'e yönlendir (fail-closed).
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  // /admin/login her zaman açık
  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const secret = getProxySecret();
  if (!secret) {
    console.error('[SECURITY CRITICAL] proxy.js: JWT_SECRET ortam değişkeni eksik. İstek fail-closed olarak /admin/login adresine yönlendirildi.');
    const loginUrl = new URL('/admin/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  const token = request.cookies.get('admin_token')?.value;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      // Token geçerli ve admin rolünde mi kontrol et
      if (payload && payload.role === 'admin') {
        return NextResponse.next();
      }
    } catch {
      // Token geçersiz veya süresi dolmuş — login'e yönlendir
    }
  }

  // Token yok veya geçersiz
  const loginUrl = new URL('/admin/login', request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Sadece /admin/* rotalarında çalış
  matcher: '/admin/:path*',
};
