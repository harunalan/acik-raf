import { withErrorHandler } from '@/lib/api/errorHandler';
import { registerSchema } from '@/lib/validations/auth';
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
  const limitResult = rateLimit(request, 10, 5 * 60 * 1000, 'register');
  if (!limitResult.success) {
    throw new RateLimitError('Çok fazla kayıt denemesi. Lütfen 5 dakika sonra tekrar deneyin.');
  }

  // 2. Body + Validation
  const body = await request.json();
  const validatedData = registerSchema.parse(body);

  // 3. Register
  const result = await authService.registerUser(validatedData);

  // 4. Response with cookie — 201 Created
  const res = NextResponse.json(
    {
      success: true,
      data: { user: result.user },
      message: 'Kayıt başarılı',
    },
    { status: 201 }
  );

  res.cookies.set('user_token', result.token, COOKIE_OPTS);

  return res;
});
