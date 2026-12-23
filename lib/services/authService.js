import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/userRepository';
import { signAdminToken, signToken } from '../auth';
import { isDefaultPassword } from '../defaultPassword';
import { clearFailures, isLocked, recordFailure } from '../rateLimit';
import { AuthenticationError, RateLimitError } from '../api/errors';
import { logger } from '../logger/index';

const assertNotLocked = (account) => {
  if (isLocked(account)) {
    throw new RateLimitError('Çok fazla hatalı deneme. Bu hesap 15 dakika kilitlendi.');
  }
};

class AuthService {
  /**
   * Admin girişi — AdminUser tablosuna bakar.
   * @param {{ username: string, password: string }}
   * @returns {Promise<{ token: string, user: Object }>}
   */
  async login({ username, password }) {
    if (!username || !password) {
      throw new AuthenticationError('Kullanıcı adı ve şifre zorunludur');
    }

    const account = `admin:${username}`;
    assertNotLocked(account);

    const user = await userRepository.findByUsername(username);

    if (!user) {
      // Timing-safe: still hash to prevent timing attacks
      await bcrypt.hash(password, 12);
      recordFailure(account);
      logger.warn(`Başarısız giriş: "${username}" (Kullanıcı bulunamadı)`);
      throw new AuthenticationError('Kullanıcı adı veya şifre hatalı');
    }

    if (!user.password) {
      logger.error(`Hesap yapılandırma hatası: ${username} için şifre alanı boş`);
      throw new AuthenticationError('Hesap yapılandırma hatası. Lütfen yöneticiyle iletişime geçin.');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      recordFailure(account);
      logger.warn(`Başarısız giriş: "${username}" (Hatalı şifre)`);
      throw new AuthenticationError('Kullanıcı adı veya şifre hatalı');
    }

    clearFailures(account);
    const token = await signAdminToken(user, { weakPassword: isDefaultPassword(password) });

    logger.info(`Başarılı giriş: "${username}"`);

    return {
      token,
      user: { id: user.id, username: user.username },
    };
  }

  /**
   * Kullanıcı girişi — User tablosuna bakar.
   * @param {{ username: string, password: string }}
   * @returns {Promise<{ token: string, user: Object }>}
   */
  async loginUser({ username, password }) {
    if (!username || !password) {
      throw new AuthenticationError('Kullanıcı adı ve şifre zorunludur');
    }

    const account = `user:${username}`;
    assertNotLocked(account);

    const user = await userRepository.findStandardUserByUsername(username);

    if (!user) {
      await bcrypt.hash(password, 12); // timing-safe
      recordFailure(account);
      logger.warn(`Kullanıcı başarısız giriş: "${username}" (Kullanıcı bulunamadı)`);
      throw new AuthenticationError('Kullanıcı adı veya şifre hatalı');
    }

    if (!user.password) {
      throw new AuthenticationError('Hesap yapılandırma hatası');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      recordFailure(account);
      logger.warn(`Kullanıcı başarısız giriş: "${username}" (Hatalı şifre)`);
      throw new AuthenticationError('Kullanıcı adı veya şifre hatalı');
    }

    clearFailures(account);
    const token = await signToken({ id: user.id, username: user.username, role: 'user' });

    logger.info(`Kullanıcı başarılı giriş: "${username}"`);

    return {
      token,
      user: { id: user.id, username: user.username, email: user.email },
    };
  }

  /**
   * Yeni kullanıcı kaydı.
   * @param {{ username: string, email: string, password: string }}
   * @returns {Promise<{ token: string, user: Object }>}
   */
  async registerUser({ username, email, password }) {
    if (!username || !email || !password) {
      throw new AuthenticationError('Tüm alanlar zorunludur');
    }

    const existingByUsername = await userRepository.findStandardUserByUsername(username);
    if (existingByUsername) {
      throw new AuthenticationError('Bu kullanıcı adı zaten kullanılıyor');
    }

    const existingByEmail = await userRepository.findStandardUserByEmail(email);
    if (existingByEmail) {
      throw new AuthenticationError('Bu e-posta adresi zaten kayıtlı');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await userRepository.createStandardUser({
      username,
      email,
      password: hashedPassword,
    });

    const token = await signToken({ id: user.id, username: user.username, role: 'user' });

    return {
      token,
      user: { id: user.id, username: user.username, email: user.email },
    };
  }
}

export const authService = new AuthService();
