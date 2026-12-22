# Pera: E-Ticaret Sitesi ve Yönetim Paneli

[![tests](https://github.com/esranurcinar/admin-paneli/actions/workflows/tests.yml/badge.svg)](https://github.com/esranurcinar/admin-paneli/actions/workflows/tests.yml)
![PHP](https://img.shields.io/badge/PHP-8.3-777BB4?logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)

Laravel ve React (Inertia.js) ile geliştirilmiş uçtan uca bir e-ticaret uygulaması. Staj sürecinde yönetim paneli olarak başladı, ardından müşterilerin alışveriş yapabildiği bir vitrinle tamamlandı.

**Canlı demo:** https://pera-eticaret.onrender.com <!-- Render adresinizle değiştirin -->
Panel için giriş ekranındaki **Süper Admin** ya da **Depo Görevlisi** düğmesine tıklamanız yeterli. Demo ücretsiz sunucuda çalıştığı için ilk açılış bir dakika kadar sürebilir; veriler her yeniden başlatmada sıfırlanır.

İki bölümden oluşur:

- **Vitrin (`/`):** Müşterilerin ürünleri gezip sepete eklediği ve üye olmadan sipariş verdiği mağaza.
- **Yönetim paneli (`/dashboard`):** Ürün, kategori, müşteri ve siparişlerin yönetildiği, rol tabanlı yetkilendirmeye sahip panel. Vitrinden gelen siparişler buraya düşer.

![Pera vitrini: ana sayfa](docs/screenshots/vitrin-ana-sayfa.webp)

## Ekran görüntüleri

### Vitrin

| Ürün sayfası | Sepet ve kupon |
|---|---|
| ![Ürün detay sayfası: fiyat, stok durumu ve sepete ekleme](docs/screenshots/urun-detay.webp) | ![Sepet: kampanyalı fiyatlar, kupon indirimi ve ücretsiz kargo](docs/screenshots/sepet-kupon.webp) |

| Sipariş onayı (havale) | Mobil görünüm |
|---|---|
| ![Sipariş onay sayfası: havale bilgileri ve sipariş özeti](docs/screenshots/siparis-onay.webp) | ![Mobilde ana sayfa ve kampanyalı kategori](docs/screenshots/mobil.webp) |

### Yönetim paneli

![Dashboard: özet kartları, haftalık sipariş trendi, durum dağılımı, en çok satanlar ve kritik stok](docs/screenshots/panel-dashboard.webp)

| Sipariş detayı | Kampanyalar |
|---|---|
| ![Web'den gelen siparişin detayı: kupon, teslimat adresi, ödeme yöntemi](docs/screenshots/panel-siparis-detay.webp) | ![Kategori kampanyaları ve durumları](docs/screenshots/panel-kampanyalar.webp) |

| Kuponlar | Giriş (demo modu) |
|---|---|
| ![Kupon listesi ve kullanım sayıları](docs/screenshots/panel-kuponlar.webp) | ![Demo hesaplarıyla tek tıkla giriş](docs/screenshots/giris.webp) |

## Özellikler

### Vitrin

- **Katalog:** Ana sayfa, kategori sayfaları (alt kategoriler dahil), isim ve ürün koduna göre arama, fiyata göre sıralama. Yalnızca yayındaki ve aktif kategorideki ürünler görünür.
- **Ürün sayfası:** Görsel galerisi, stok durumu ("Son 3 ürün", "Tükendi"), ürün özellikleri ve zengin metin açıklaması (DOMPurify ile temizlenerek gösterilir).
- **Sepet:** Oturumda tutulur, fiyatlar her seferinde veritabanından okunur. Stoktan fazla ürün eklenemez; satıştan kalkan ürün sepetten otomatik çıkar. Ücretsiz kargo eşiğine kalan tutar gösterilir.
- **Kampanya ve indirimler:** Ürüne indirimli fiyat girilebilir; kategoriye tarihli yüzde kampanyası tanımlanabilir (alt kategoriler dahil). İndirimler üst üste binmez, en düşük fiyat geçerli olur. Vitrinde eski fiyat üstü çizili, indirim oranı rozetle gösterilir; yürüyen kampanyalar ana sayfada duyurulur.
- **Kupon:** Sepette kupon kodu girilir (yüzde ya da sabit tutar). Kod büyük/küçük harf duyarsızdır, sabit indirim sepet tutarını aşamaz, pasif yapılan kupon sepetlerden düşer. Kupon tahminine karşı dakikada 10 deneme sınırı vardır.
- **Misafir siparişi:** Üyelik gerekmez. Kapıda ödeme veya havale/EFT seçilebilir; havalede sipariş sonrası banka bilgileri gösterilir. Aynı e-postayla gelen müşteri mevcut kayda bağlanır.
- **Ürün görselleri:** Örnek ürünlerin illüstrasyonları `tools/product_illustrations.py` betiğiyle çizilmiştir (telif içermez) ve seeder ile otomatik yüklenir.
- **Güvenli sipariş akışı:** Stok kontrolü ve düşümü tek veritabanı işleminde, satır kilidiyle (`lockForUpdate`) yapılır. Stok yetmezse hiçbir şey kaydedilmez. Fiyat istemciden alınmaz. Onay sayfasını yalnızca siparişi veren tarayıcı görebilir. Ödeme adımı dakikada 10 denemeyle sınırlıdır.

### Yönetim paneli

- **Dashboard:** Bugün gelen ve bekleyen siparişler, kritik stoktaki ürünler. Recharts ile üç grafik: son 8 haftanın sipariş trendi, sipariş durum dağılımı ve en çok satan ürünler. Süper Admin için ek istatistikler (müşteri sayısı, aylık ciro).
- **Ürün yönetimi:** Ürün ekleme, düzenleme, çoklu görsel yükleme, SKU ve stok takibi, zengin metin editörü ile açıklama (Tiptap).
- **Kampanya ve kupon yönetimi:** Kampanyalar durumlarıyla (Yayında, Planlandı, Sona erdi, Kapalı) listelenir. Kuponların kaç siparişte kullanıldığı görünür; kullanılmış kupon silinemez, pasif yapılabilir.
- **Kategori yönetimi:** Kategoriye özel özellikler ve kategori bazlı kritik stok eşiği.
- **Sipariş yönetimi:** Sipariş oluşturma, detay görüntüleme ve durum güncelleme (Bekliyor, Onaylandı, Kargoya Verildi, Tamamlandı, İptal). Web'den gelen siparişler işaretlenir; teslimat adresi, ödeme yöntemi ve müşteri notu görünür. Sipariş oluşturulunca stok düşer, iptal edilince geri eklenir; iptal edilen sipariş yeniden açılamaz.
- **Müşteri yönetimi:** Müşteri kayıtları ve birden fazla adres. Sipariş ekranından hızlı adres ekleme.
- **Kullanıcı ve rol yönetimi:** Spatie Permission ile roller. Süper Admin tüm modüllere erişir. Depo Görevlisi (`warehouse_officer`) yalnızca siparişleri ve ürünleri görüntüleyebilir ve sipariş durumunu güncelleyebilir. Kurallar hem rota düzeyinde uygulanır hem de otomatik testlerle doğrulanır.
- **Kimlik doğrulama:** Giriş, şifre sıfırlama, e-posta doğrulama ve profil yönetimi (Laravel Breeze tabanlı). Herkese açık kayıt kapalıdır; rolü atanmamış hesaplar panele giremez.

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Backend | PHP 8.3+, Laravel 13, Laravel Sanctum |
| Frontend | React 18, Inertia.js 2, Tailwind CSS, Headless UI |
| Yetkilendirme | Spatie Laravel Permission |
| Grafikler | Recharts |
| Güvenlik | DOMPurify (ürün açıklaması), Laravel rate limiting |
| Zengin metin | Tiptap |
| Derleme | Vite |
| Yayın | Docker, FrankenPHP, Render (bkz. [docs/YAYINLAMA.md](docs/YAYINLAMA.md)) |
| Veritabanı | SQLite (varsayılan), MySQL ile de çalışacak şekilde yapılandırılabilir |
| Test | Pest, GitHub Actions |

## Kurulum

Gereksinimler: PHP 8.3+, Composer, Node.js 20.19+ (veya 22.12+).

```bash
git clone https://github.com/esranurcinar/admin-paneli.git
cd admin-paneli

composer install
npm install

cp .env.example .env
php artisan key:generate
```

`.env` dosyasında demo yönetici bilgilerini kendinize göre değiştirin:

```env
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=guclu-bir-sifre
```

Veritabanını oluşturup örnek verileri yükleyin:

```bash
touch database/database.sqlite      # Windows: type nul > database\database.sqlite
php artisan migrate
php artisan db:seed
php artisan storage:link
```

Geliştirme sunucusunu başlatın (iki ayrı terminalde):

```bash
php artisan serve
npm run dev
```

- Vitrin: `http://localhost:8000`
- Yönetim paneli: `http://localhost:8000/login` (`.env` dosyasına yazdığınız bilgilerle giriş yapın)

Seeder örnek olarak bir yürüyen kampanya ("Kış sporları haftası", Spor & Outdoor'da %20), bir planlanmış kampanya ve `HOSGELDIN10` (%10), `PERA150` (150 ₺) kuponlarını ekler.

Mağaza adı, kargo ücreti, ücretsiz kargo eşiği ve havale bilgileri `.env` dosyasındaki `SHOP_*` değişkenleriyle değiştirilebilir.

Üretim için arayüzü derlemek: `npm run build`

## Roller

| Rol | Yetkiler |
|---|---|
| Süper Admin | Tüm modüller: kategoriler, müşteriler, kullanıcılar, ürün ve sipariş ekleme/düzenleme/silme, tüm istatistikler |
| Depo Görevlisi (`warehouse_officer`) | Dashboard, ürün listesi, sipariş listesi ve detayı, sipariş durumu güncelleme |
| Rolü olmayan hesap | Panele giriş yapamaz |
| Misafir (vitrin) | Ürünleri gezme, sepet, üye olmadan sipariş verme |

Panel için herkese açık kayıt sayfası yoktur. Yeni kullanıcıları ve rollerini Süper Admin hesabıyla **Kullanıcılar** sayfasından ekleyebilirsiniz.

## Testler

Proje Pest ile yazılmış **195 otomatik test** içerir. Her push ve pull request'te GitHub Actions üzerinde çalışır; arayüz derlemesi de ayrı bir adımda kontrol edilir.

```bash
php artisan test
```

| Test dosyası | Neyi doğrular |
|---|---|
| `Auth/AuthenticationTest` | Giriş, hatalı şifre, 5 hatalı denemeden sonra geçici engel, rolsüz hesabın girememesi, kaydın kapalı olması |
| `AuthorizationTest` | Her rolün hangi sayfaları açıp hangilerinde 403 aldığı; Depo Görevlisinin kategori, müşteri, ürün, sipariş ve kullanıcı oluşturamaması |
| `CategoryTest` | Kategori ekleme, benzersiz slug üretimi, alt kategori, doğrulama kuralları, ürünü olan kategorinin silinememesi |
| `CustomerTest` | Müşteri ekleme ve güncelleme, e-posta tekilliği, doğrulama kuralları, arama, siparişi olan müşterinin silinememesi |
| `OrderStatusTest` | Geçerli durumlara geçiş, tanımsız durumların reddedilmesi |
| `Shop/CatalogTest` | Yalnızca yayındaki ürünlerin görünmesi, slug ile ürün sayfası, alt kategoriler, arama, sıralama |
| `Shop/CartTest` | Sepete ekleme, stok sınırı, adet güncelleme, satıştan kalkan ürünün çıkması, kargo eşiği |
| `Shop/CheckoutTest` | Misafir siparişi, stok düşümü, stok yetmezse hiçbir şeyin kaydedilmemesi, fiyat manipülasyonu, onay sayfasının yalnızca sahibine açık olması, hız sınırı |
| `Shop/PricingTest` | İndirimli fiyat, kampanya tarihleri, alt kategori kapsamı, indirimlerin üst üste binmemesi, kupon hesapları, pasif kupon, siparişe kaydedilen indirim, panel doğrulamaları |
| `OrderPlacementTest` | Panelden sipariş, adres anlık kaydı, başka müşterinin adresinin reddedilmesi, iptalde stok iadesi |
| `DemoModeTest` | Canlı demoda kullanıcı yönetimi, şifre değişikliği ve dosya yüklemenin kapalı olması; demo şifrelerinin yalnızca giriş ekranında gösterilmesi |
| `DashboardTest` | Grafik verileri (hafta sınırları dahil), iptal edilen siparişlerin satışa sayılmaması, ciro hesabı, kategori bazlı kritik stok, Depo Görevlisinin ciroyu görememesi |

Yetki testleri veri setleriyle yazılmıştır: yeni bir sayfa eklendiğinde ilgili listeye bir satır eklemek, o sayfanın her rol için doğru davrandığını kontrol etmeye yeter.

## Klasör yapısı

```
app/Http/Controllers/   # Panel denetleyicileri
app/Http/Controllers/Shop/ # Vitrin: ana sayfa, katalog, ürün, sepet, ödeme
app/Services/           # Pricing (fiyat, kampanya, kupon), OrderPlacer (sipariş ve stok), Cart (oturum sepeti)
app/Models/             # Eloquent modelleri
database/migrations/    # Tablo yapıları ve rol/izin tanımları
database/seeders/       # Örnek veri (kategori, ürün, müşteri, son 8 haftaya yayılmış siparişler)
resources/js/Pages/     # React sayfaları (Inertia); vitrin sayfaları Pages/Shop altında
resources/js/Components # Ortak React bileşenleri
routes/web.php          # Rotalar ve rol kısıtlamaları
tests/Feature/          # Pest testleri
tools/                  # Ürün illüstrasyonlarını üreten betik
docker/, Dockerfile     # Canlı demo imajı ve açılış betiği
render.yaml             # Render servis tanımı
docs/                   # Yayın rehberi ve ekran görüntüleri
.github/workflows/      # GitHub Actions (testler + arayüz derlemesi)
```

## Not

Seeder ile gelen ürün, müşteri ve sipariş verileri tamamen kurgusaldır. Vitrin bir portföy projesidir; gerçek ödeme alınmaz ve havale bilgileri örnektir.

## Lisans

[MIT](LICENSE)
