/**
 * Temel uygulama hatası sınıfı.
 * Diğer tüm özel hatalar bu sınıftan türetilir.
 */
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validasyon (doğrulama) hataları (400)
 */
export class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400);
    this.errors = errors;
  }
}

/**
 * Kimlik doğrulama hataları (401)
 * Örn: Yanlış şifre, eksik token
 */
export class AuthenticationError extends AppError {
  constructor(message = 'Kimlik doğrulama başarısız') {
    super(message, 401);
  }
}

/**
 * Yetkilendirme hataları (403)
 * Örn: Admin olmayan birinin admin sayfasına girmeye çalışması
 */
export class AuthorizationError extends AppError {
  constructor(message = 'Bu işlem için yetkiniz yok') {
    super(message, 403);
  }
}

/**
 * Kayıt bulunamadı hataları (404)
 */
export class NotFoundError extends AppError {
  constructor(message = 'Kayıt bulunamadı') {
    super(message, 404);
  }
}

/**
 * Depolama katmanı hataları (500)
 */
export class StorageError extends AppError {
  constructor(message = 'Dosya işlemi başarısız') {
    super(message, 500);
  }
}

/**
 * Çok fazla istek (429)
 */
export class RateLimitError extends AppError {
  constructor(message = 'Çok fazla istek. Lütfen daha sonra tekrar deneyin.') {
    super(message, 429);
  }
}
