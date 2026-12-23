import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth';
import { AuthenticationError } from '@/lib/api/errors';

export const GET = withErrorHandler(async (request) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const [totalResearchers, totalPublications, docStats, popularPublications, topResearchers] = await Promise.all([
    prisma.researcher.count(),
    prisma.document.count(),
    prisma.document.aggregate({
      _sum: { views: true, downloads: true, likes: true }
    }),
    // En popüler 5 yayın
    prisma.document.findMany({
      take: 5,
      orderBy: { views: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        views: true,
        downloads: true,
        likes: true,
        category: { select: { name: true } }
      }
    }),
    // En çok yayını olan 5 araştırmacı
    prisma.researcher.findMany({
      take: 5,
      orderBy: { documents: { _count: 'desc' } },
      select: {
        id: true,
        name: true,
        slug: true,
        title: true,
        department: true,
        institution: { select: { name: true } },
        _count: { select: { documents: true } }
      }
    }),
  ]);

  const activeResearchers = topResearchers.map(({ institution, _count, ...r }) => ({
    ...r,
    institution: institution?.name || null,
    publicationCount: _count.documents
  }));

  return successResponse({
    stats: {
      totalResearchers,
      totalPublications,
      totalViews: docStats._sum.views || 0,
      totalDownloads: docStats._sum.downloads || 0,
      totalLikes: docStats._sum.likes || 0
    },
    popularPublications,
    activeResearchers
  });
});
