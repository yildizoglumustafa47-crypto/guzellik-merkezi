# Lina Güzellik Atölyesi · Tanıtım demosu

Mevcut Next.js projesinin statik demo sürümüdür. Tasarım, hizmet detayları, fiyatlar, kampanyalar, galeri, ekip, yorum, iletişim ve randevu ekranları korunarak geliştirilmiştir. İşletme adı, fiyatlar, ekip rolleri ve yorumlar örnektir.

## Yerel çalıştırma

Node.js 22.13 veya üstü ve npm gerekir.

1. `npm install`
2. Yayın adresi belli ise `.env.example` dosyasını `.env.local` olarak kopyalayın ve `SITE_URL=https://adresiniz.netlify.app` yazın. Yalnızca alan adı kök adresini kullanın.
3. `npm run build`
4. `npm start` ile http://localhost:3000 adresini açın.
5. `npm test` ile sayfa ve bağlantı kontrollerini çalıştırın.
6. Chromium tabanlı Chrome veya Edge kuruluysa `npm run test:browser` ile 1440, 768 ve 390 piksel tarayıcı testlerini çalıştırın. Gerekirse `CHROME_PATH` ile tarayıcı dosyasını belirtin.

## Ücretsiz statik yayın

`npm run build` sonunda `out/` klasörü oluşur. Bu klasörün içeriği statik hosting için hazırdır. Site sunucuda Node.js, SQLite veya ücretli servis gerektirmez.

Netlify Drop üzerinden `out` klasörünü yükleyebilirsiniz. Git üzerinden yayınlamak için depo kökünü bağlayın. `netlify.toml` dosyası derleme komutunu ve yayın klasörünü tanımlar. Netlify ortamında SITE_URL verilmezse Netlify'nin URL değişkeni kullanılır. Elle yüklemede yayın adresini SITE_URL olarak ayarlayıp yeniden derleyin ve güncel out klasörünü yükleyin. Yayın kök dizininde yapılmalıdır.

Diğer statik hosting sağlayıcıları için de out içeriğini alan adının köküne yükleyin ve dizinlerin index.html dosyalarını sunmalarını sağlayın.

## Demo davranışı

Randevu ve yorum formları yalnızca tarayıcıda çalışır. Gönderim sunucuya yapılmaz, bilgiler kaydedilmez ve gerçek randevu oluşmaz. WhatsApp, telefon ve harita yönlendirmeleri demoda kapalıdır. Yönetici yolu statik yayında bulunmaz. Hosting sağlayıcısının standart erişim günlükleri kendi ayarlarına bağlıdır.

Örnek içerik `lib/demo-content.ts` içinde tanımlıdır. Derleme sırasında bellekte SQLite ile hazırlanır ve statik sayfalara dönüştürülür. Yeniden derlemede yeniden oluşturulur. Fotoğraf kaynakları `ASSET-LICENSES.md` içindedir.

## Gerçek işletme sürümü

Orijinal yönetim, SQLite, giriş, içerik düzenleme ve randevu iş akışları kaynakta korunmuştur. Bu sürüm ayrı bir Node.js sunucusu ve kalıcı, yedeklenen disk gerektirir.

1. `.env.local` içinde en az 10 karakterlik ADMIN_PASSWORD ve en az 32 karakterlik rastgele SESSION_SECRET tanımlayın. HTTPS yayın adresini SITE_URL olarak yazın.
2. `npm run build:live` ve `npm run start:live` çalıştırın.
3. Yönetim adresi `/admin` yoludur. Geliştirmede `npm run dev:live` kullanılabilir.

Canlı işletme kullanımı öncesinde güvenlik, erişim kontrolü, kişisel veri işleme, aydınlatma metinleri, yedekleme ve hizmet içerikleri ayrıca değerlendirilmelidir. Demo statik çıktısı gerçek randevu sistemi olarak kullanılamaz.
