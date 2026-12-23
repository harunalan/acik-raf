import { z } from 'zod';

// Slug üretici yardımcı (Türkçe karakter ve normalizasyon desteği)
export function slugify(text) {
  if (!text) return '';
  const trMap = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'c', Ğ: 'g', İ: 'i', Ö: 'o', Ş: 's', Ü: 'u' };
  return text
    .toString()
    .replace(/[çğışöüÇĞİŞÖÜ]/g, m => trMap[m] || m)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
    .slice(0, 100);
}

export const documentCreateSchema = z.object({
  title: z.string().min(1, 'Başlık zorunludur').trim(),
  slug: z.string().optional(), // Otomatik üretilir, gönderilmezse title'dan türetilir
  subtitle: z.string().optional().default(''),
  abstract: z.string().optional().default(''),
  language: z.string().optional().default('tr'),
  type: z.string().optional().default('Makale'),
  publishDate: z.string().optional(),
  doi: z.string().optional(),
  isbn: z.string().optional(),
  issn: z.string().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pageRange: z.string().optional(),
  licenseType: z.string().optional().default('Tüm Hakları Saklıdır'),

  pdfUrl: z.string().min(1, 'PDF URL zorunludur'),
  coverUrl: z.string().optional(),
  pages: z.number().int().min(0).optional().default(0),
  fileSize: z.string().optional().default('Bilinmiyor'),
  coverGradient: z.string().optional().default('linear-gradient(135deg, #667eea 0%, #764ba2 100%)'),
  coverEmoji: z.string().optional().default('📚'),

  categoryId: z.string().nullable().optional(),
  publisherId: z.string().nullable().optional(),
  journalId: z.string().nullable().optional(),

  researcherIds: z.array(z.string()).optional().default([]),
  keywordIds: z.array(z.string()).optional().default([]),
  collectionIds: z.array(z.string()).optional().default([]),
});

export const documentUpdateSchema = documentCreateSchema.partial();

export const idParamSchema = z.object({
  id: z.string().cuid('Geçersiz ID formatı'),
});

export const documentQuerySchema = z.object({
  q: z.string().optional(),
  author: z.string().optional(),
  researcher: z.string().optional(),
  institution: z.string().optional(),
  publisher: z.string().optional(),
  publicationType: z.string().optional(),
  language: z.string().optional(),
  year: z.string().transform(val => parseInt(val)).pipe(z.number().int()).optional(),
  yearFrom: z.string().transform(val => parseInt(val)).pipe(z.number().int()).optional(),
  yearTo: z.string().transform(val => parseInt(val)).pipe(z.number().int()).optional(),
  tags: z.string().optional(),
  keywords: z.string().optional(),
  license: z.string().optional(),
  doi: z.string().optional(),
  category: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'popular', 'az', 'relevance']).optional().default('newest'),
  page: z.string().transform(val => parseInt(val)).pipe(z.number().int().min(1)).optional().default('1'),
  limit: z.string().transform(val => parseInt(val)).pipe(z.number().int().min(1).max(100)).optional().default('12'),
  cursor: z.string().optional(),
});
