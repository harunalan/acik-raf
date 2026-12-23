import { withErrorHandler } from '@/lib/api/errorHandler';
import { errorResponse, successResponse } from '@/lib/api/response';
import { getAdminFromRequest, signAdminToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { adminSettingsSchema } from '@/lib/validations/auth';
import { logger } from '@/lib/logger/index';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 12,
  path: '/',
};

export const GET = withErrorHandler(async (request) => {
  const admin = await getAdminFromRequest(request);
  if (!admin || admin.role !== 'admin') {
    return errorResponse('Yetkisiz erişim. Yönetici girişi yapmalısınız.', 401);
  }

  const adminDb = await prisma.adminUser.findUnique({
    where: { id: admin.id },
    select: { id: true, username: true },
  });

  if (!adminDb) {
    return errorResponse('Yönetici hesabı bulunamadı.', 404);
  }

  return successResponse({
    username: adminDb.username,
  });
});

export const POST = withErrorHandler(async (request) => {
  const admin = await getAdminFromRequest(request);
  if (!admin || admin.role !== 'admin') {
    return errorResponse('Yetkisiz erişim. Yönetici girişi yapmalısınız.', 401);
  }

  const body = await request.json();
  const { username, currentPassword, newPassword, confirmPassword } = body;

  // 1. Zod Validation
  adminSettingsSchema.parse({
    username,
    currentPassword,
    newPassword: newPassword || undefined,
    confirmPassword: confirmPassword || undefined,
  });

  // 2. Fetch admin from DB
  const adminDb = await prisma.adminUser.findUnique({ where: { id: admin.id } });
  if (!adminDb) {
    return errorResponse('Yönetici hesabı bulunamadı.', 404);
  }

  // 3. Verify current password
  const isValidPassword = await bcrypt.compare(currentPassword, adminDb.password);
  if (!isValidPassword) {
    return errorResponse('Mevcut şifreniz hatalı.', 400);
  }

  const updateData = {};
  let usernameChanged = false;

  // 4. Check Username change
  if (username !== adminDb.username) {
    const existing = await prisma.adminUser.findUnique({ where: { username } });
    if (existing) {
      return errorResponse('Bu kullanıcı adı başka bir yönetici tarafından kullanılıyor.', 400);
    }
    updateData.username = username;
    usernameChanged = true;
  }


  // 6. Check Password change
  if (newPassword) {
    updateData.password = await bcrypt.hash(newPassword, 12);
  }

  // If nothing changes
  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({
      success: true,
      data: { username: adminDb.username },
      message: 'Herhangi bir değişiklik yapılmadı.',
    }, { status: 200 });
  }

  // 7. Save to DB
  const updatedAdmin = await prisma.adminUser.update({
    where: { id: admin.id },
    data: updateData,
  });

  logger.info(`Yönetici bilgileri güncellendi: ${updatedAdmin.username}`);

  const res = NextResponse.json({
    success: true,
    data: { username: updatedAdmin.username },
    message: 'Giriş bilgileriniz başarıyla güncellendi.',
  }, { status: 200 });

  // Renew JWT token with updated username
  const newToken = await signAdminToken(updatedAdmin, { weakPassword: admin.weakPassword && !newPassword });
  res.cookies.set('admin_token', newToken, COOKIE_OPTS);

  return res;
});
