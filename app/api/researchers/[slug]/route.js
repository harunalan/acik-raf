import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';

export const GET = withErrorHandler(async (request, { params }) => {
  const { slug } = await params;

  const researcher = await prisma.researcher.findUnique({
    where: { slug },
    include: {
      institution: true,
      documents: {
        orderBy: { publishDate: 'desc' },
        select: {
          id: true,
          title: true,
          slug: true,
          type: true,
          publishDate: true,
          views: true,
          downloads: true,
          likes: true,
          coverGradient: true,
          category: { select: { name: true } },
        },
      },
    },
  });

  if (!researcher) throw new NotFoundError('Araştırmacı bulunamadı');

  // Aggregate stats
  const stats = researcher.documents.reduce(
    (acc, doc) => ({
      totalViews: acc.totalViews + (doc.views || 0),
      totalDownloads: acc.totalDownloads + (doc.downloads || 0),
      totalLikes: acc.totalLikes + (doc.likes || 0),
    }),
    { totalViews: 0, totalDownloads: 0, totalLikes: 0 }
  );

  return successResponse({ researcher, stats });
});
