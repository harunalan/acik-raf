/**
 * Logger Abstraction
 * İleride Winston, Pino veya harici bir logging servisine (Datadog, Sentry vb.)
 * geçiş yapmayı kolaylaştırmak için soyutlanmış log sınıfı.
 */

class Logger {
  constructor() {
    this.env = process.env.NODE_ENV || 'development';
  }

  /**
   * @param {string} message 
   * @param {object} meta 
   */
  debug(message, meta = {}) {
    if (this.env !== 'production') {
      console.debug(`[DEBUG] ${message}`, Object.keys(meta).length ? meta : '');
    }
  }

  /**
   * @param {string} message 
   * @param {object} meta 
   */
  info(message, meta = {}) {
    console.info(`[INFO] ${message}`, Object.keys(meta).length ? meta : '');
  }

  /**
   * @param {string} message 
   * @param {object} meta 
   */
  warn(message, meta = {}) {
    console.warn(`[WARN] ${message}`, Object.keys(meta).length ? meta : '');
  }

  /**
   * @param {string} message 
   * @param {Error|object} errorOrMeta 
   */
  error(message, errorOrMeta = {}) {
    console.error(`[ERROR] ${message}`, errorOrMeta);
  }
}

export const logger = new Logger();
