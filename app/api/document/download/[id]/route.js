import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { errorResponse } from '@/lib/api/response';
import { NotFoundError, ValidationError } from '@/lib/api/errors';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import net from 'net';
import dns from 'dns';
import http from 'http';
import https from 'https';
import { URL } from 'url';

const MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
const PDF_MAGIC_BYTES = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D]); // %PDF-
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

/**
 * IPv4 adresinin özel, yerel veya rezerve edilmiş bloklarda olup olmadığını denetler.
 */
function isPrivateOrReservedIPv4(ip) {
  const parts = ip.split('.').map(p => parseInt(p, 10));
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
    return true; // Geçersiz IPv4 -> engelle
  }
  const [b0, b1, b2, b3] = parts;

  // 0.0.0.0/8 (Mevcut ağ / this network)
  if (b0 === 0) return true;

  // 10.0.0.0/8 (Özel ağ - RFC 1918)
  if (b0 === 10) return true;

  // 100.64.0.0/10 (CGNAT / Shared Address Space - RFC 6598)
  if (b0 === 100 && b1 >= 64 && b1 <= 127) return true;

  // 127.0.0.0/8 (Loopback / Localhost - RFC 1122)
  if (b0 === 127) return true;

  // 169.254.0.0/16 (Link-local / Bulut Metadata: 169.254.169.254 - RFC 3927)
  if (b0 === 169 && b1 === 254) return true;

  // 172.16.0.0/12 (Özel ağ - RFC 1918: 172.16.0.0 - 172.31.255.255)
  if (b0 === 172 && b1 >= 16 && b1 <= 31) return true;

  // 192.0.0.0/24 (IETF Protokol atamaları)
  if (b0 === 192 && b1 === 0 && b2 === 0) return true;

  // 192.0.2.0/24 (TEST-NET-1)
  if (b0 === 192 && b1 === 0 && b2 === 2) return true;

  // 192.88.99.0/24 (6to4 Relay)
  if (b0 === 192 && b1 === 88 && b2 === 99) return true;

  // 192.168.0.0/16 (Özel ağ - RFC 1918)
  if (b0 === 192 && b1 === 168) return true;

  // 198.18.0.0/15 (Benchmark testleri)
  if (b0 === 198 && (b1 === 18 || b1 === 19)) return true;

  // 198.51.100.0/24 (TEST-NET-2)
  if (b0 === 198 && b1 === 51 && b2 === 100) return true;

  // 203.0.113.0/24 (TEST-NET-3)
  if (b0 === 203 && b1 === 0 && b2 === 113) return true;

  // 224.0.0.0/4 (Multicast / Sınıf D)
  if (b0 >= 224 && b0 <= 239) return true;

  // 240.0.0.0/4 (Rezerve / Sınıf E ve Broadcast 255.255.255.255)
  if (b0 >= 240) return true;

  return false;
}

/**
 * IPv6 adresinin özel, yerel veya rezerve edilmiş bloklarda olup olmadığını denetler.
 */
function isPrivateOrReservedIPv6(ip) {
  const normalized = ip.toLowerCase();

  // IPv4-mapped IPv6 (::ffff:192.168.1.1 vb.)
  if (normalized.startsWith('::ffff:')) {
    const v4Part = normalized.replace('::ffff:', '');
    if (net.isIPv4(v4Part)) {
      return isPrivateOrReservedIPv4(v4Part);
    }
  }

  // Belirtilmemiş (::) ve Loopback (::1)
  if (normalized === '::' || normalized === '::1' || normalized === '0:0:0:0:0:0:0:0' || normalized === '0:0:0:0:0:0:0:1') {
    return true;
  }

  // Unique Local Addresses (fc00::/7 -> fc.. ve fd..)
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true;
  }

  // Link-Local Unicast (fe80::/10 -> fe8, fe9, fea, feb)
  if (/^fe[89ab]/i.test(normalized)) {
    return true;
  }

  // Multicast (ff00::/8)
  if (normalized.startsWith('ff')) {
    return true;
  }

  // Dokümantasyon (2001:db8::/32)
  if (normalized.startsWith('2001:db8') || normalized.startsWith('2001:0db8')) {
    return true;
  }

  // Discard prefix (100::/64)
  if (normalized.startsWith('100:')) {
    return true;
  }

  return false;
}

/**
 * Herhangi bir IP adresinin (IPv4 veya IPv6) özel ağa ait olup olmadığını belirler.
 */
function isPrivateOrReservedIP(ip) {
  const version = net.isIP(ip);
  if (version === 4) return isPrivateOrReservedIPv4(ip);
  if (version === 6) return isPrivateOrReservedIPv6(ip);
  return true; // Geçersiz IP'yi güvenlik gereği engelle
}

/**
 * URL yapısını ve izin verilen portları doğrular.
 */
function validateUrlStructure(urlString) {
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    throw new ValidationError('Geçersiz URL formatı');
  }

  // Yalnızca HTTP ve HTTPS protokollerine izin ver
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ValidationError('Yalnızca güvenli HTTP ve HTTPS protokollerine izin verilir');
  }

  // URL içinde kullanıcı adı ve parola bulunmasını engelle (örn. http://admin:pass@host)
  if (parsed.username || parsed.password) {
    throw new ValidationError('URL kimlik doğrulama bilgisi içeremez');
  }

  const hostname = parsed.hostname.toLowerCase();

  // Yasaklı yerel alan adları ve uzantılar
  const blockedHostnames = ['localhost', 'broadcasthost', 'local', 'ip6-localhost', 'ip6-loopback'];
  if (
    blockedHostnames.includes(hostname) ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.lan') ||
    hostname.endsWith('.home.arpa') ||
    hostname.endsWith('.corp')
  ) {
    throw new ValidationError('Yerel ağ veya iç adreslere erişim engellendi');
  }

  // Standart web portları dışındaki portlara erişimi sınırla
  const port = parsed.port ? parseInt(parsed.port, 10) : (parsed.protocol === 'https:' ? 443 : 80);
  const allowedPorts = [80, 443, 8080, 8443];
  if (!allowedPorts.includes(port)) {
    throw new ValidationError('Güvenlik nedeniyle belirtilen ağ portuna erişim engellendi');
  }

  return { parsed, port };
}

/**
 * DNS Çözümleme ve DNS Rebinding korumalı güvenli harici PDF indirici.
 * - Soket bağlantısı kurulurken IP adresini lookup aşamasında denetler (DNS Rebinding engeli).
 * - Yönlendirmeleri (Redirects) adım adım denetler.
 * - Dosya boyutu (50MB) ve PDF Magic Bytes (%PDF-) kontrolü yapar.
 */
async function fetchSafeExternalPdf(targetUrl, maxRedirects = 3) {
  if (maxRedirects < 0) {
    throw new ValidationError('Çok fazla yönlendirme döngüsü tespit edildi');
  }

  const { parsed, port } = validateUrlStructure(targetUrl);

  // İlk DNS doğrulaması (Erken tespit)
  const dnsRecords = await dns.promises.lookup(parsed.hostname, { all: true });
  if (!dnsRecords || dnsRecords.length === 0) {
    throw new NotFoundError('Hedef sunucu adresi çözümlenemedi');
  }

  for (const record of dnsRecords) {
    if (isPrivateOrReservedIP(record.address)) {
      throw new ValidationError('Özel ağ veya iç IP adreslerine erişim engellendi');
    }
  }

  const transport = parsed.protocol === 'https:' ? https : http;

  return new Promise((resolve, reject) => {
    const req = transport.request(
      {
        hostname: parsed.hostname,
        port,
        path: parsed.pathname + parsed.search,
        method: 'GET',
        headers: {
          'User-Agent': 'AcikRaf-DocumentFetcher/1.0',
          'Accept': 'application/pdf,*/*;q=0.8',
        },
        timeout: 15000, // 15 saniye zaman aşımı
        // DNS Rebinding Koruması: Soket açılmadan hemen önce IP tekrar doğrulanır
        lookup: (hostname, options, callback) => {
          dns.lookup(hostname, options, (err, address, family) => {
            if (err) return callback(err);
            if (isPrivateOrReservedIP(address)) {
              return callback(new ValidationError('DNS Rebinding engellendi: IP özel ağ adresine işaret ediyor'));
            }
            callback(null, address, family);
          });
        },
      },
      async (res) => {
        // Yönlendirme (Redirect) yönetimi
        if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
          const redirectLocation = res.headers.location;
          req.destroy();
          if (!redirectLocation) {
            return reject(new ValidationError('Yönlendirme adresi eksik'));
          }
          try {
            const nextUrl = new URL(redirectLocation, targetUrl).href;
            const redirectedBuffer = await fetchSafeExternalPdf(nextUrl, maxRedirects - 1);
            return resolve(redirectedBuffer);
          } catch (redirectError) {
            return reject(redirectError);
          }
        }

        if (res.statusCode !== 200) {
          req.destroy();
          return reject(new NotFoundError(`Harici dosya indirilemedi (HTTP ${res.statusCode})`));
        }

        const contentLength = parseInt(res.headers['content-length'] || '0', 10);
        if (contentLength > MAX_PDF_SIZE_BYTES) {
          req.destroy();
          return reject(new ValidationError('PDF dosyası 50 MB sınırını aşıyor'));
        }

        const chunks = [];
        let downloadedBytes = 0;

        res.on('data', (chunk) => {
          downloadedBytes += chunk.length;
          if (downloadedBytes > MAX_PDF_SIZE_BYTES) {
            req.destroy();
            return reject(new ValidationError('İndirilen dosya boyutu 50 MB sınırını aştı'));
          }
          chunks.push(chunk);
        });

        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          // PDF Magic Byte Doğrulaması (%PDF-)
          if (buffer.length < 5 || !buffer.subarray(0, 5).equals(PDF_MAGIC_BYTES)) {
            return reject(new ValidationError('İndirilen dosya geçerli bir PDF formatında değil'));
          }
          resolve(buffer);
        });

        res.on('error', (err) => {
          reject(err);
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      reject(new ValidationError('Dosya indirme işlemi zaman aşımına uğradı'));
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.end();
  });
}

/**
 * Path Traversal korumalı yerel dosya yolu çözümleyici.
 * - URL decoding ve çift kodlama (double encoding) ataklarını temizler.
 * - Null-byte injection ve backslash kaçışlarını önler.
 * - Hedef dosya yolunu strictly public/uploads dizini sınırında tutar.
 * - Sembolik bağlantıları (symlink) realpath ile denetler.
 */
function getSafeLocalFilePath(pdfUrl) {
  if (typeof pdfUrl !== 'string' || !pdfUrl.trim()) {
    throw new ValidationError('Geçersiz dosya yolu');
  }

  // 1. Parametre ve etiketleri (#toolbar vb.) kaldır
  let cleanUrl = pdfUrl.split('?')[0].split('#')[0].trim();

  // 2. URL decode kontrolü
  try {
    cleanUrl = decodeURIComponent(cleanUrl);
    if (cleanUrl.includes('%')) {
      cleanUrl = decodeURIComponent(cleanUrl);
    }
  } catch {
    throw new ValidationError('Geçersiz URL kodlaması');
  }

  // 3. Null-byte kontrolü
  if (cleanUrl.includes('\0')) {
    throw new ValidationError('Geçersiz karakter tespit edildi');
  }

  // 4. Standartlaştırma
  const normalizedSlashUrl = cleanUrl.replace(/\\/g, '/');
  if (!normalizedSlashUrl.startsWith('/uploads/') && !normalizedSlashUrl.startsWith('uploads/')) {
    return null; // Yerel upload formatında değil
  }

  // Dizin atlama kontrolü: /uploads/ ön ekini çıkar
  const relativeSubpath = normalizedSlashUrl.replace(/^\/?uploads\//, '');
  if (!relativeSubpath || relativeSubpath.trim() === '') {
    throw new ValidationError('Dosya adı belirtilmedi');
  }

  // 5. Kök dizin sınırında çözümle
  const resolvedPath = path.resolve(UPLOADS_DIR, relativeSubpath);

  // 6. Path Traversal Doğrulaması: resolvedPath, UPLOADS_DIR sınırları içinde kalmalıdır
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) && resolvedPath !== UPLOADS_DIR) {
    throw new ValidationError('Dizin atlama (Path Traversal) girişimi engellendi');
  }

  // 7. Dosya varlığı kontrolü
  if (!fs.existsSync(resolvedPath)) {
    throw new NotFoundError('Belge sunucu depolama alanında bulunamadı');
  }

  // 8. Sembolik bağlantı (Symlink) atlama kontrolü
  const realPath = fs.realpathSync(resolvedPath);
  if (!realPath.startsWith(UPLOADS_DIR + path.sep) && realPath !== UPLOADS_DIR) {
    throw new ValidationError('Sembolik bağlantı ile dizin atlama engellendi');
  }

  // 9. Dizin değil, geçerli dosya olduğunu doğrula
  const stat = fs.statSync(realPath);
  if (!stat.isFile()) {
    throw new ValidationError('Geçersiz dosya');
  }

  return realPath;
}

export const GET = withErrorHandler(async (request, { params }) => {
  const { id } = await params;

  const doc = await prisma.document.findUnique({
    where: { id },
  });

  if (!doc) {
    return errorResponse('Belge bulunamadı', 404);
  }

  // Temel uzantı kontrolü
  const isPdfExtension =
    doc.pdfUrl.toLowerCase().endsWith('.pdf') ||
    doc.pdfUrl.toLowerCase().includes('.pdf#') ||
    doc.pdfUrl.toLowerCase().includes('.pdf?');

  if (!isPdfExtension) {
    return errorResponse('Sadece PDF dosyaları indirilebilir', 400);
  }

  let body;
  let contentLength;

  try {
    // 1. Yerel dosya kontrolü (Path Traversal Korumalı)
    const localSafePath = getSafeLocalFilePath(doc.pdfUrl);

    if (localSafePath) {
      // Dosyayı belleğe almadan akış olarak gönder
      contentLength = fs.statSync(localSafePath).size;
      body = Readable.toWeb(fs.createReadStream(localSafePath));
    } else {
      // 2. Harici dosya kontrolü (SSRF & DNS Rebinding Korumalı)
      body = await fetchSafeExternalPdf(doc.pdfUrl);
      contentLength = body.length;
    }
  } catch (error) {
    const statusCode = error.statusCode || (error.name === 'NotFoundError' ? 404 : 400);
    return errorResponse(error.message || 'Dosya indirilemedi', statusCode);
  }

  // İndirme sayacını artır
  await prisma.document
    .update({
      where: { id },
      data: { downloads: { increment: 1 } },
    })
    .catch((err) => console.error('İndirme sayacı artırma hatası:', err));

  // Güvenli dosya adı oluştur
  const safeFilename =
    doc.title
      .replace(/[^a-zA-Z0-9\s-ğüşöçıİĞÜŞÖÇ]/g, '')
      .trim()
      .replace(/\s+/g, '_') || 'belge';

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(contentLength),
      'Content-Disposition': `attachment; filename="${encodeURIComponent(safeFilename)}.pdf"`,
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});
