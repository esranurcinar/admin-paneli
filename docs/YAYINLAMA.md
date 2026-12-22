# Canlı demoyu yayınlama (Render)

Proje, Render'ın ücretsiz planında Docker ile çalışacak şekilde hazırlanmıştır. Gerekli her şey repoda:

| Dosya | Görevi |
|---|---|
| `Dockerfile` | Arayüzü derler, PHP bağımlılıklarını kurar, uygulamayı FrankenPHP ile çalıştırır |
| `docker/start.sh` | Açılışta veritabanını sıfırdan kurar, örnek verileri yükler, sunucuyu başlatır |
| `render.yaml` | Render servis tanımı (Blueprint): bölge, sağlık kontrolü, ortam değişkenleri |

## Adımlar

1. **Repoyu GitHub'a gönderin** ve herkese açık (public) yapın.
2. [render.com](https://render.com) adresinde GitHub hesabınızla oturum açın.
3. **New → Blueprint** seçin ve bu repoyu bağlayın. Render, `render.yaml` dosyasını otomatik bulur.
4. Render sizden üç değer ister:
   - `SEED_ADMIN_PASSWORD`: Süper Admin demo şifresi
   - `SEED_WAREHOUSE_PASSWORD`: Depo Görevlisi demo şifresi
   - `APP_URL`: Şimdilik boş bırakabilirsiniz (5. adımda doldurulur)

   > Demo şifreleri giriş ekranında herkese gösterilir. Başka hiçbir yerde kullanmadığınız basit bir şifre seçin (örn. `pera-demo-2026`).
5. **Apply** ile servisi oluşturun. İlk derleme 5-10 dakika sürer. Bittiğinde servis adresi görünür (örn. `https://pera-eticaret.onrender.com`; ad doluysa Render sonuna ek koyar).
6. Servisin **Environment** sekmesinde `APP_URL` değerini bu adresle güncelleyin. Render yeniden yayınlar.
7. README'nin başındaki demo bağlantısını kendi adresinizle değiştirin.

## Demo nasıl davranır?

- **Uyku:** Ücretsiz planda 15 dakika ziyaret olmazsa servis uykuya geçer. Sonraki ziyarette yaklaşık bir dakika içinde uyanır. Linki paylaşmadan önce bir kez açmak iyi olur.
- **Sıfırlanma:** Servis her açıldığında veritabanı örnek verilerle sıfırdan kurulur. Ziyaretçilerin yaptığı değişiklikler kalıcı değildir.
- **Demo modu** (`DEMO_MODE=true`): Giriş ekranında demo hesapları gösterilir. Kullanıcı yönetimi, profil ve şifre değişikliği ile dosya yükleme kapalıdır; sipariş, ürün, kampanya ve kupon işlemleri çalışır.
- **Otomatik yayın:** `autoDeployTrigger: checksPass` sayesinde yeni bir commit yalnızca GitHub Actions testleri geçerse yayına alınır.

## Docker ile yerelde çalıştırma (isteğe bağlı)

Docker Desktop kuruluysa canlı ortamın aynısını kendi bilgisayarınızda deneyebilirsiniz:

```bash
docker build -t pera .
docker run --rm -p 8080:8080 \
  -e DEMO_MODE=true \
  -e SEED_ADMIN_EMAIL=admin@pera.demo -e SEED_ADMIN_PASSWORD=pera-demo-2026 \
  -e SEED_WAREHOUSE_EMAIL=depo@pera.demo -e SEED_WAREHOUSE_PASSWORD=pera-demo-2026 \
  pera
```

Ardından `http://localhost:8080` adresini açın.

## Sorun giderme

- **Derleme hatası:** Render'da servisin **Logs** sekmesindeki derleme kaydına bakın.
- **Sayfalar açılıyor ama stil yok:** `public/build` derlenmemiştir; derleme kaydında `npm run build` adımını kontrol edin.
- **500 hatası:** Çalışma kaydında (Logs) hata mesajı görünür; `LOG_CHANNEL=stderr` olduğu için tüm hatalar oraya yazılır.
