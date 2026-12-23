import { requireAdmin } from '@/lib/auth';
import { documentCreateSchema, documentQuerySchema } from '@/lib/validations/document';
import { documentService } from '@/lib/services/documentService';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse, created } from '@/lib/api/response';
import { AuthenticationError } from '@/lib/api/errors';

/** GET /api/documents */
export const GET = withErrorHandler(async (request) => {
  // Parse query params
  const url = new URL(request.url);
  const rawParams = Object.fromEntries(url.searchParams.entries());
  
  const validatedQuery = documentQuerySchema.parse(rawParams);

  const result = await documentService.getAllDocuments(validatedQuery);
  
  return successResponse(result.data, 200, {
    page: result.page,
    limit: validatedQuery.limit,
    total: result.total,
    totalPages: result.totalPages,
    hasNext: result.hasNext,
    hasPrevious: result.hasPrevious,
  }, validatedQuery);
});

export const POST = withErrorHandler(async (request) => {
  const authError = await requireAdmin(request);
  if (authError) {
    throw new AuthenticationError('Yetkisiz erişim');
  }

  const body = await request.json();
  const validatedData = documentCreateSchema.parse(body);

  const document = await documentService.createDocument(validatedData);

  return created(document);
});
