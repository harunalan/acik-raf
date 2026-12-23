import { prisma } from '../prisma';

/**
 * User Repository
 * Yalnızca veritabanı (Prisma) erişiminden sorumludur.
 * Business logic (şifre doğrulama vb.) içermez.
 */
export class UserRepository {
  /** Admin kullanıcıyı username ile bulur */
  async findByUsername(username) {
    if (!username) return null;
    return prisma.adminUser.findUnique({ where: { username } });
  }

  /** Normal kullanıcıyı username ile bulur */
  async findStandardUserByUsername(username) {
    if (!username) return null;
    return prisma.user.findUnique({ where: { username } });
  }

  /** Normal kullanıcıyı email ile bulur */
  async findStandardUserByEmail(email) {
    if (!email) return null;
    return prisma.user.findUnique({ where: { email } });
  }

  /** Normal kullanıcı oluşturur */
  async createStandardUser(data) {
    return prisma.user.create({ data });
  }
}

export const userRepository = new UserRepository();
