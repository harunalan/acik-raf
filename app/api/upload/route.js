import { extname } from 'path';
import { requireUser, requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage/index';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { AuthenticationError, ValidationError } from '@/lib/api/errors';

export const runtime = 'nodejs';

function extractPageCount(buffer) {
  try {
    const text = buffer.toString('latin1');
    const countMatches = [...text.matchAll(/\/Count\s+(\d+)/g)];
    if (countMatches.length > 0) {
      const counts = countMatches.map(m => parseInt(m[1]));
      const max = Math.max(...counts);
      if (max > 0) return max;
    }
    const pageMatches = text.match(/\/Type\s*\/Page[^s]/g);
    if (pageMatches) return pageMatches.length;
    return 0;
  } catch {
    return 0;
  }
}

export const POST = withErrorHandler(async (request) => {
  // Allow either User or Admin
  let authError = await requireUser(request);
  if (authError) {
    authError = await requireAdmin(request);
  }
  
  if (authError) {
    throw new AuthenticationError('Yetkisiz erişim');
  }

  const formData = await request.formData();
  const file = formData.get('file');

  if (!file) {
    throw new ValidationError('Dosya seçilmedi');
  }

  const ext = extname(file.name).toLowerCase();
  const allowedPdf = ['.pdf'];
  const allowedImages = ['.jpg', '.jpeg', '.png', '.webp'];

  const isPdf = allowedPdf.includes(ext);
  const isImage = allowedImages.includes(ext);

  if (!isPdf && !isImage) {
    throw new ValidationError('Yalnızca PDF veya Görsel (.jpg, .jpeg, .png, .webp) dosyaları kabul edilir');
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  if (isPdf) {
    const MAX_SIZE = 50 * 1024 * 1024; // 50 MB
    if (file.size > MAX_SIZE) {
      throw new ValidationError('PDF dosyası 50 MB sınırını aşıyor');
    }

    // PDF magic bytes (%PDF-)
    const PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D]);
    if (!buffer.subarray(0, 5).equals(PDF_MAGIC)) {
      throw new ValidationError('Geçersiz dosya: gerçek bir PDF dosyası değil');
    }

    const [result, pageCount] = await Promise.all([
      storage.upload(file, buffer),
      Promise.resolve(extractPageCount(buffer)),
    ]);

    return successResponse({
      url: result.url,
      filename: result.filename,
      size: `${result.sizeMB} MB`,
      pages: pageCount,
      type: 'pdf'
    });
  } else {
    // Image validation
    const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
    if (file.size > MAX_IMAGE_SIZE) {
      throw new ValidationError('Görsel dosyası 5 MB sınırını aşıyor');
    }

    // Basic Image magic bytes check (JPEG: FF D8, PNG: 89 50 4E 47, WEBP: 52 49 46 46 (RIFF))
    const header = buffer.subarray(0, 4);
    const isJpeg = header[0] === 0xFF && header[1] === 0xD8;
    const isPng = header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47;
    const isRiff = header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46; // RIFF
    
    if (!isJpeg && !isPng && !isRiff) {
      throw new ValidationError('Geçersiz dosya: desteklenen bir görsel formatı değil');
    }

    const result = await storage.upload(file, buffer);

    return successResponse({
      url: result.url,
      filename: result.filename,
      size: `${result.sizeMB} MB`,
      type: 'image'
    });
  }
});
