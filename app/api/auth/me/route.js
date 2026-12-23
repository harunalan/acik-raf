import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { getUserFromRequest, getAdminFromRequest } from '@/lib/auth';

export const GET = withErrorHandler(async (request) => {
  const admin = await getAdminFromRequest(request);
  const user = await getUserFromRequest(request);

  if (admin) {
    return successResponse({
      authenticated: true,
      role: 'admin',
      username: admin.username,
      weakPassword: admin.weakPassword,
      user: { id: admin.id, username: admin.username },
    });
  }

  if (user) {
    return successResponse({
      authenticated: true,
      role: 'user',
      username: user.username,
      user,
    });
  }

  return successResponse({
    authenticated: false,
    user: null,
  });
});
