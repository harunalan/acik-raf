import { withErrorHandler } from '@/lib/api/errorHandler';
import { loginSchema } from '@/lib/validations/auth';
import { authService } from '@/lib/services/authService';
import { rateLimit } from '@/lib/rateLimit';
import { isDefaultPassword, isLocalRequest } from '@/lib/defaultPassword';
import { AuthorizationError, RateLimitError } from '@/lib/api/errors';
import { NextResponse } from 'next/server';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 12,
  path: '/',
};

export const POST = withErrorHandler(async (request) => {
  // 1. Rate Limit
  const limitResult = rateLimit(request, 10, 5 * 60 * 1000, 'admin-login');
  if (!limitResult.success) {
    throw new RateLimitError('Çok fazla giriş denemesi. Lütfen 5 dakika sonra tekrar deneyin.');
  }

  // 2. Body + Validation
  const body = await request.json();
  const { username, password } = loginSchema.parse(body);

  // Varsayılan şifre yalnızca bu bilgisayardan çalışır (hesabın varlığını ele vermeden)
  if (isDefaultPassword(password) && !isLocalRequest(request)) {
    throw new AuthorizationError('Varsayılan şifreyle yalnızca sunucunun çalıştığı bilgisayardan giriş yapılabilir.');
  }

  // 3. Auth Business Logic
  const result = await authService.login({ username, password });

  // 4. Build response — NextResponse constructor supports cookies
  const res = NextResponse.json(
    {
      success: true,
      data: { username: result.user.username },
      message: 'Giriş başarılı',
    },
    { status: 200 }
  );

  res.cookies.set('admin_token', result.token, COOKIE_OPTS);

  return res;
});
