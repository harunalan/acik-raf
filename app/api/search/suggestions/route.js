import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { searchService } from '@/lib/services/search/index';
import { z } from 'zod';

const suggestionQuerySchema = z.object({
  q: z.string().min(2, 'En az 2 karakter girmelisiniz').optional().default(''),
});

/** GET /api/search/suggestions */
export const GET = withErrorHandler(async (request) => {
  const url = new URL(request.url);
  const rawParams = Object.fromEntries(url.searchParams.entries());
  
  const validatedQuery = suggestionQuerySchema.parse(rawParams);

  if (!validatedQuery.q) {
    return successResponse({
      suggestions: [], publications: [], researchers: [], keywords: [], categories: [], publishers: []
    });
  }

  const result = await searchService.getSuggestions(validatedQuery.q);
  
  return successResponse(result);
});
