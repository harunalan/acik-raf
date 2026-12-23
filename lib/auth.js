import { createHash } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from './prisma';

/**
 * Güvenli JWT anahtarı alıcı.
 * Sabit (hardcoded) fallback anahtar kaldırılmıştır.
 * Ortam değişkeni (JWT_SECRET) tanımlanmamışsa veya geçersizse fail-closed davranır.
 */
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || typeof secret !== 'string' || secret.trim().length === 0) {
    throw new Error('GÜVENLİK HATASI: JWT_SECRET ortam değişkeni tanımlanmamış. Kimlik doğrulama işlemi durduruldu (fail-closed).');
  }
  if (secret.length < 32) {
    throw new Error('GÜVENLİK HATASI: JWT_SECRET en az 32 karakter uzunluğunda olmalıdır.');
  }
  return new TextEncoder().encode(secret);
}

/** Sign a JWT (default: 7-day expiry) */
export async function signToken(payload, expiresIn = '7d') {
  const secret = getJwtSecret();
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

/** Verify JWT — returns payload or null (fail-closed) */
export async function verifyToken(token) {
  if (!token) return null;
  try {
    const secret = getJwtSecret();
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (err) {
    // JWT_SECRET eksikse konsola kritik güvenlik uyarısı ver
    if (err?.message?.includes('JWT_SECRET')) {
      console.error('[SECURITY CRITICAL]', err.message);
    }
    // Her türlü hata durumunda (geçersiz token, eksik anahtar vb.) yetkilendirmeyi reddet
    return null;
  }
}

/** Şifre değişince eski oturumları geçersiz kılan parmak izi */
const passwordVersion = (passwordHash) =>
  createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);

/** Yönetici oturumu: 12 saat geçerli, mevcut şifreye bağlı */
export function signAdminToken(admin, { weakPassword = false } = {}) {
  return signToken({
    id: admin.id,
    username: admin.username,
    role: 'admin',
    pv: passwordVersion(admin.password),
    weakPassword,
  }, '12h');
}

/** Yöneticiyi çerezden doğrular; rol, hesap ve şifre sürümü tutmuyorsa null döner */
export async function getAdminFromRequest(request) {
  const payload = await verifyToken(request.cookies.get('admin_token')?.value);
  if (payload?.role !== 'admin' || !payload.pv) return null;

  const admin = await prisma.adminUser.findUnique({ where: { id: payload.id } });
  if (!admin || passwordVersion(admin.password) !== payload.pv) return null;

  return { id: admin.id, username: admin.username, role: 'admin', weakPassword: Boolean(payload.weakPassword) };
}

/** Check if request is authenticated — returns 401 response or null */
export async function requireAdmin(request) {
  const admin = await getAdminFromRequest(request);
  if (!admin || admin.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Yetkisiz erişim' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return null; // null = authorized
}

/** Extract standard user from request cookie */
export async function getUserFromRequest(request) {
  const payload = await verifyToken(request.cookies.get('user_token')?.value);
  return payload?.role === 'user' ? payload : null;
}

/** Check if request is authenticated as user — returns 401 response or null */
export async function requireUser(request) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'Yetkisiz erişim' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return null; // null = authorized
}
