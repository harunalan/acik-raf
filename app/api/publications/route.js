import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';

export const GET = withErrorHandler(async (request) => {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const type = searchParams.get('type') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');
  const skip = (page - 1) * limit;

  const where = {
    AND: [
      q ? {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { abstract: { contains: q, mode: 'insensitive' } },
          { subtitle: { contains: q, mode: 'insensitive' } },
        ],
      } : {},
      category ? { category: { slug: category } } : {},
      type ? { type: { equals: type, mode: 'insensitive' } } : {},
    ],
  };

  const orderBy = {
    newest: { publishDate: 'desc' },
    popular: { views: 'desc' },
    downloads: { downloads: 'desc' },
    liked: { likes: 'desc' },
  }[sort] || { publishDate: 'desc' };

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: {
        id: true,
        title: true,
        slug: true,
        subtitle: true,
        abstract: true,
        type: true,
        publishDate: true,
        views: true,
        downloads: true,
        likes: true,
        pages: true,
        fileSize: true,
        coverGradient: true,
        language: true,
        category: { select: { name: true, slug: true } },
        researchers: { select: { name: true, slug: true, title: true } },
        keywords: { select: { name: true, slug: true } },
      },
    }),
    prisma.document.count({ where }),
  ]);

  return successResponse({
    publications: documents,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});
