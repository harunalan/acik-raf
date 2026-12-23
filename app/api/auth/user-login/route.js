import { withErrorHandler } from '@/lib/api/errorHandler';
import { loginSchema } from '@/lib/validations/auth';
import { authService } from '@/lib/services/authService';
import { rateLimit } from '@/lib/rateLimit';
import { RateLimitError } from '@/lib/api/errors';
import { NextResponse } from 'next/server';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 7,
  path: '/',
};

export const POST = withErrorHandler(async (request) => {
  // 1. Rate Limit
  const limitResult = rateLimit(request, 10, 5 * 60 * 1000, 'user-login');
  if (!limitResult.success) {
    throw new RateLimitError('Çok fazla giriş denemesi. Lütfen 5 dakika sonra tekrar deneyin.');
  }

  // 2. Body + Validation
  const body = await request.json();
  const { username, password } = loginSchema.parse(body);

  // 3. Auth
  const result = await authService.loginUser({ username, password });

  // 4. Response with cookie
  const res = NextResponse.json(
    {
      success: true,
      data: { user: result.user },
      message: 'Giriş başarılı',
    },
    { status: 200 }
  );

  res.cookies.set('user_token', result.token, COOKIE_OPTS);

  return res;
});
