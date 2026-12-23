import { rateLimit } from '@/lib/rateLimit';
import { idParamSchema } from '@/lib/validations/document';
import { documentService } from '@/lib/services/documentService';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { RateLimitError } from '@/lib/api/errors';

/** POST /api/documents/[id]/view — görüntülenme sayısını artır */
export const POST = withErrorHandler(async (request, { params }) => {
  // Spam koruması: 1 dakikada (60000 ms) maksimum 10 görüntüleme artırma isteği
  const limitResult = rateLimit(request, 10, 60 * 1000, 'view');
  if (!limitResult.success) {
    throw new RateLimitError('Çok fazla istek. Lütfen biraz bekleyin.');
  }

  const { id } = idParamSchema.parse(await params);
  const document = await documentService.incrementView(id);

  return successResponse({ views: document.views });
});
