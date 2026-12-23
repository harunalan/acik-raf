import { AppError } from './errors';
import { errorResponse, validationError } from './response';
import { logger } from '../logger/index';
import { ZodError } from 'zod';

let Prisma;
try {
  Prisma = require('@prisma/client').Prisma;
} catch {
  Prisma = null;
}

export function withErrorHandler(handler) {
  return async (request, context) => {
    const startTime = Date.now();
    try {
      return await handler(request, context, startTime);
    } catch (error) {
      logger.error('API Error:', { message: error.message, stack: error.stack, url: request.url });

      if (error instanceof AppError) {
        return errorResponse(error.message, error.statusCode, null, startTime);
      }

      if (error instanceof ZodError) {
        const formattedErrors = error.issues.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        return validationError(formattedErrors, startTime);
      }

      if (Prisma && error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return errorResponse('Benzersiz kayıt çakışması (Unique constraint failed)', 409, null, startTime);
        }
        if (error.code === 'P2025') {
          return errorResponse('Kayıt bulunamadı', 404, null, startTime);
        }
      }

      return errorResponse('Beklenmeyen bir sunucu hatası oluştu', 500, null, startTime);
    }
  };
}
