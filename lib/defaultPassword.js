/** Herkesin tahmin edebileceği yönetici şifreleri */
const DEFAULT_PASSWORDS = new Set(['admin', 'admin123']);

export const isDefaultPassword = (password) => DEFAULT_PASSWORDS.has(password);

const isLocalAddress = (ip) => /^(::1|(::ffff:)?127\.\d+\.\d+\.\d+)$/.test(ip);

/** İstek, sunucunun çalıştığı bilgisayardan mı geliyor? */
export function isLocalRequest(request) {
  const host = (request.headers.get('host') || '').replace(/:\d+$/, '');
  if (!['localhost', '127.0.0.1', '[::1]'].includes(host)) return false;
  const forwarded = request.headers.get('x-forwarded-for');
  return !forwarded || forwarded.split(',').every(ip => isLocalAddress(ip.trim()));
}
