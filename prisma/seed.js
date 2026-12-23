// Başlangıç verisi: yönetici hesabı ve kategoriler.
// Tekrar çalıştırmak güvenlidir; var olan kayıtlara dokunmaz.

const { randomBytes } = require('crypto');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Sosyal Bilimler', slug: 'sosyal-bilimler' },
  { name: 'Tarih', slug: 'tarih', parent: 'sosyal-bilimler' },
  { name: 'Mühendislik', slug: 'muhendislik' },
  { name: 'Bilgisayar Mühendisliği', slug: 'bilgisayar-muhendisligi', parent: 'muhendislik' },
  { name: 'Hukuk', slug: 'hukuk' },
  { name: 'Psikoloji', slug: 'psikoloji' },
  { name: 'Tıp', slug: 'tip' },
  { name: 'Sağlık Bilimleri', slug: 'saglik-bilimleri' },
  { name: 'Fizik', slug: 'fizik' },
  { name: 'Kimya', slug: 'kimya' },
  { name: 'Biyoloji', slug: 'biyoloji' },
  { name: 'Matematik', slug: 'matematik' },
  { name: 'Ekonomi', slug: 'ekonomi' },
  { name: 'İşletme', slug: 'isletme' },
  { name: 'Sosyoloji', slug: 'sosyoloji' },
  { name: 'Siyaset Bilimi', slug: 'siyaset-bilimi' },
  { name: 'Sanat ve Tasarım', slug: 'sanat-ve-tasarim' },
];

async function main() {
  if ((await prisma.adminUser.count()) === 0) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    // Şifre verilmezse rastgele üretilir ve yalnızca bir kez gösterilir
    const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString('base64url');
    await prisma.adminUser.create({
      data: { username, email: 'admin@example.com', password: await bcrypt.hash(password, 12) },
    });
    console.log(`Yönetici oluşturuldu: ${username}`);
    if (!process.env.ADMIN_PASSWORD) {
      console.log(`Şifre (not alın, tekrar gösterilmez): ${password}`);
    }
  }

  for (const { name, slug, parent } of CATEGORIES) {
    const parentId = parent
      ? (await prisma.category.findUnique({ where: { slug: parent } }))?.id
      : undefined;
    await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug, parentId } });
  }
  console.log(`${CATEGORIES.length} kategori hazır.`);
}

main()
  .catch((e) => {
    console.error('Başlangıç verisi eklenemedi:', e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
