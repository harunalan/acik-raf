import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';

export const GET = withErrorHandler(async (request) => {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');
  const skip = (page - 1) * limit;

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { expertise: { contains: q, mode: 'insensitive' } },
          { department: { contains: q, mode: 'insensitive' } },
          { biography: { contains: q, mode: 'insensitive' } },
        ],
      }
    : {};

  const [researchers, total] = await Promise.all([
    prisma.researcher.findMany({
      where,
      skip,
      take: limit,
      orderBy: { name: 'asc' },
      include: {
        institution: { select: { name: true } },
        _count: { select: { documents: true } },
      },
    }),
    prisma.researcher.count({ where }),
  ]);

  return successResponse({
    researchers,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});
