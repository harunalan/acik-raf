/**
 * Basit in-memory rate limiter
 * Vercel veya diğer Serverless/Edge ortamlarda her instance kendi belleğine sahip
 * olduğundan %100 global bir koruma sağlamaz ancak genel spam ve brute-force
 * ataklarını önemli ölçüde azaltır.
 * 
 * Production'da Redis tabanlı bir rate limiter önerilir (örn. Upstash Redis).
 */

const rateLimitMap = new Map();
const failureMap = new Map();

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

/** Süresi dolan kayıtları temizler; bellek sınırsız büyümesin */
function prune(map, now) {
  if (map.size < 5000) return;
  for (const [key, record] of map) if (now > record.resetTime) map.delete(key);
}

/** Hesap kilidi: IP değişse bile aynı hesaba yapılan hatalı denemeleri sayar */
export function isLocked(account) {
  const record = failureMap.get(account);
  return Boolean(record && record.count >= MAX_FAILURES && Date.now() <= record.resetTime);
}

export function recordFailure(account) {
  const now = Date.now();
  prune(failureMap, now);
  const record = failureMap.get(account);
  if (record && now <= record.resetTime) record.count++;
  else failureMap.set(account, { count: 1, resetTime: now + LOCK_MS });
}

export const clearFailures = (account) => failureMap.delete(account);

/**
 * 
 * @param {Request} request - Next.js Request nesnesi
 * @param {number} limit - Pencere süresince izin verilen maksimum istek
 * @param {number} windowMs - Zaman penceresi (milisaniye cinsinden)
 * @param {string} bucket - Sayaç adı; farklı uçlar birbirinin hakkını tüketmesin
 * @returns {{ success: boolean, limit: number, remaining: number, reset: number }}
 */
export function rateLimit(request, limit, windowMs, bucket = 'default') {
  // IP adresini al
  const ip = `${bucket}:${request.headers.get('x-forwarded-for') || 'unknown'}`;
  const now = Date.now();
  prune(rateLimitMap, now);
  
  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return { success: true, limit, remaining: limit - 1, reset: now + windowMs };
  }
  
  const record = rateLimitMap.get(ip);
  
  // Süre dolmuşsa sıfırla
  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + windowMs;
    return { success: true, limit, remaining: limit - 1, reset: record.resetTime };
  }
  
  // Sınır aşıldıysa
  if (record.count >= limit) {
    return { success: false, limit, remaining: 0, reset: record.resetTime };
  }
  
  // İsteği kabul et ve sayacı artır
  record.count++;
  return { success: true, limit, remaining: limit - record.count, reset: record.resetTime };
}
