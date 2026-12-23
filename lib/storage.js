export const DEFAULT_CATEGORIES = [
  'Teknoloji', 'Bilim', 'Tarih', 'Edebiyat', 'Felsefe',
  'Matematik', 'Sanat', 'Hukuk', 'Tıp', 'Ekonomi', 'Diğer'
];

export const COVER_GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  'linear-gradient(135deg, #fd7043 0%, #ff8a65 100%)',
  'linear-gradient(135deg, #26c6da 0%, #00acc1 100%)',
  'linear-gradient(135deg, #ab47bc 0%, #7b1fa2 100%)',
];

// Her kayıtlı temanın ekranda gösterilen sakin kapak tonu (COVER_GRADIENTS ile aynı sırada).
// Veritabanındaki coverGradient değeri yalnızca tema anahtarı olarak kullanılır.
const COVER_TONES = [
  '#4A5A7A', '#8C4A52', '#3F6E8C', '#4F7358', '#A8653F', '#6E5A82',
  '#8A6A3B', '#9A5B6B', '#56708F', '#7A4B32', '#2F6B6B', '#5B3F66',
];

export function coverTone(gradient) {
  return COVER_TONES[Math.max(0, COVER_GRADIENTS.indexOf(gradient))];
}
