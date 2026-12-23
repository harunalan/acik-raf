import { NextResponse } from 'next/server';

function createMeta(startTime) {
  const executionTime = startTime ? `${Date.now() - startTime}ms` : undefined;
  return {
    timestamp: new Date().toISOString(),
    requestId: `req-${Math.random().toString(36).substr(2, 9)}`,
    executionTime,
  };
}

export function successResponse(data, status = 200, pagination = null, filters = null, startTime = null) {
  const response = {
    success: true,
    data,
  };

  if (pagination) response.pagination = pagination;
  if (filters) response.filters = filters;
  
  response.meta = createMeta(startTime);

  return NextResponse.json(response, { status });
}

export function created(data, startTime = null) {
  return successResponse(data, 201, null, null, startTime);
}

export function errorResponse(message, status = 400, errors = null, startTime = null) {
  const response = {
    success: false,
    message,
  };
  if (errors) {
    response.errors = errors;
  }
  response.meta = createMeta(startTime);

  return NextResponse.json(response, { status });
}

export function validationError(errors, startTime = null) {
  return errorResponse('Validasyon hatası', 400, errors, startTime);
}

export function unauthorized(message = 'Yetkisiz erişim', startTime = null) {
  return errorResponse(message, 401, null, startTime);
}

export function forbidden(message = 'Bu işlem için yetkiniz yok', startTime = null) {
  return errorResponse(message, 403, null, startTime);
}

export function notFound(message = 'Kayıt bulunamadı', startTime = null) {
  return errorResponse(message, 404, null, startTime);
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}
