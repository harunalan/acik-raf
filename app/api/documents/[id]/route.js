import { requireAdmin } from '@/lib/auth';
import { documentUpdateSchema, idParamSchema } from '@/lib/validations/document';
import { documentService } from '@/lib/services/documentService';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { AuthenticationError } from '@/lib/api/errors';

/** GET /api/documents/[id] */
export const GET = withErrorHandler(async (request, { params }) => {
  const { id } = idParamSchema.parse(await params);
  const document = await documentService.getDocumentById(id);
  return successResponse(document);
});

/** PUT /api/documents/[id] */
export const PUT = withErrorHandler(async (request, { params }) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const { id } = idParamSchema.parse(await params);
  const body = await request.json();
  const validatedData = documentUpdateSchema.parse(body);

  const document = await documentService.updateDocument(id, validatedData);
  return successResponse(document);
});

/** DELETE /api/documents/[id] */
export const DELETE = withErrorHandler(async (request, { params }) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const { id } = idParamSchema.parse(await params);
  await documentService.deleteDocument(id);
  
  return successResponse({ success: true, message: 'Belge başarıyla silindi' });
});
