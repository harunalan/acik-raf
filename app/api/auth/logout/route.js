import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';

export const POST = withErrorHandler(async () => {
  const response = successResponse({ success: true, message: 'Çıkış yapıldı' });
  
  // Clear user token
  response.cookies.delete('user_token');
  // Clear admin token (if any)
  response.cookies.delete('admin_token');

  return response;
});

export const DELETE = POST;
