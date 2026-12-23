# Açık Raf

Açık kaynaklı dijital akademik kütüphane. Kitap, makale ve tezleri PDF olarak yayımlayın; okurlar arasın, kitap görünümünde okusun ve indirsin.

![Açık Raf ana sayfası](docs/ana-sayfa.png)

## Özellikler

- **Kütüphane ve arama:** kategori, yazar ve etikete göre arama, öneriler, sıralama
- **İki okuma biçimi:** tarayıcının PDF görünümü ve sayfa çevirmeli kitap görünümü
- **Araştırmacı profilleri:** biyografi, uzmanlık alanları, yayınlar ve istatistikler
- **Yönetim paneli:** kitap ve araştırmacı ekleme, düzenleme, silme
- **Her ekrana uyumlu:** telefon, tablet ve masaüstü

## Teknolojiler

Next.js 16 (App Router), React 19, Tailwind CSS 3, PostgreSQL, Prisma 5. Kitap görünümü pdf.js'i cdnjs üzerinden yükler.

## Kurulum

Gerekenler: Node.js 20.9 veya üstü ve PostgreSQL.

```bash
git clone https://github.com/harunalan/acik-raf.git
cd acik-raf
npm install
cp .env.example .env
```

`.env` içinde `DATABASE_URL` ve `JWT_SECRET` değerlerini doldurun. Ardından:

```bash
npm run db:push   # tabloları oluşturur
npm run db:seed   # yönetici hesabını ve kategorileri ekler
npm run dev
```

Site [http://localhost:3000](http://localhost:3000), yönetim paneli [/admin/login](http://localhost:3000/admin/login) adresinde açılır. Yönetici şifresini `db:seed` komutu ekrana yazar.

Üretim için `npm run build` ve `npm start` kullanın.

## Güvenlik

- `dev` ve `start` komutları yalnızca `127.0.0.1` adresini dinler. Dışarı açmak için önüne HTTPS sağlayan bir ters vekil (Nginx, Caddy) koyun.
- Hatalı girişler hesap ve IP bazında sınırlanır. Sayaçlar bellekte tutulur; birden çok sunucu kullanıyorsanız Redis gibi ortak bir depo gerekir.
- Yüklenen dosyalar `public/uploads` klasöründe durur ve bağlantısını bilen herkese açıktır.
- `.env`, yüklenen dosyalar ve veritabanı yedekleri depoya eklenmez.

## Katkı

Hata bildirimi ve önerileriniz için issue açabilir, değişiklikleriniz için pull request gönderebilirsiniz. Göndermeden önce `npm run lint` ve `npm run build` komutlarının hatasız çalıştığını kontrol edin.

## Geliştiren

[harunalan](https://github.com/harunalan)

## Lisans

Bu proje [MIT lisansı](LICENSE) ile yayımlanır.
