import { rateLimit } from '@/lib/rateLimit';
import { idParamSchema } from '@/lib/validations/document';
import { documentService } from '@/lib/services/documentService';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { RateLimitError } from '@/lib/api/errors';

/** POST /api/documents/[id]/like — beğeni sayısını artır */
export const POST = withErrorHandler(async (request, { params }) => {
  // Spam koruması: 1 dakikada maksimum 15 beğeni artırma isteği
  const limitResult = rateLimit(request, 15, 60 * 1000, 'like');
  if (!limitResult.success) {
    throw new RateLimitError('Çok fazla istek. Lütfen biraz bekleyin.');
  }

  const { id } = idParamSchema.parse(await params);
  const document = await documentService.incrementLike(id);

  return successResponse({ likes: document.likes });
});
