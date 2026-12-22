<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Campaign;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\Customer;
use App\Models\Address;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Giriş Kullanıcısı (Süper Admin)
        // Bilgiler .env dosyasından okunur: SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
        $superAdminRole = Role::firstOrCreate(['name' => 'Süper Admin']);

        $admin = User::updateOrCreate(
            ['email' => env('SEED_ADMIN_EMAIL', 'admin@example.com')],
            ['name' => 'Admin', 'password' => bcrypt(env('SEED_ADMIN_PASSWORD', 'password'))]
        );
        $admin->assignRole($superAdminRole);

        // Depo Görevlisi demo hesabı (isteğe bağlı: SEED_WAREHOUSE_EMAIL ve SEED_WAREHOUSE_PASSWORD)
        if (env('SEED_WAREHOUSE_EMAIL') && env('SEED_WAREHOUSE_PASSWORD')) {
            $officer = User::updateOrCreate(
                ['email' => env('SEED_WAREHOUSE_EMAIL')],
                ['name' => 'Depo Görevlisi', 'password' => bcrypt(env('SEED_WAREHOUSE_PASSWORD')), 'email_verified_at' => now()]
            );
            $officer->assignRole(Role::firstOrCreate(['name' => 'warehouse_officer']));
        }

        // 2. Kategoriler
        $categoriesData = [
            ['name' => 'Elektronik', 'slug' => 'elektronik', 'is_active' => true],
            ['name' => 'Giyim & Moda', 'slug' => 'giyim-moda', 'is_active' => true],
            ['name' => 'Ev & Yaşam', 'slug' => 'ev-yasam', 'is_active' => true],
            ['name' => 'Spor & Outdoor', 'slug' => 'spor-outdoor', 'is_active' => true],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[] = Category::firstOrCreate(['slug' => $cat['slug']], $cat);
        }

        // 3. Ürünler
        $productsData = [
            [
                'name' => 'Kablosuz Kulaklık ANC',
                'sku' => 'PRD-ELK-001',
                'description' => 'Aktif gürültü engelleme özellikli yüksek kaliteli kulaklık.',
                'price' => 2499.99,
                'stock_quantity' => 45,
                'is_published' => true,
                'category_id' => $categories[0]->id,
            ],
            [
                'name' => 'Mekanik Klavye RGB',
                'sku' => 'PRD-ELK-002',
                'description' => 'Blue switch mekanik tuşlu oyuncu klavyesi.',
                'price' => 1850.00,
                'stock_quantity' => 20,
                'is_published' => true,
                'category_id' => $categories[0]->id,
            ],
            [
                'name' => 'Oversize Pamuklu Tişört',
                'sku' => 'PRD-MOD-001',
                'description' => '%100 organik pamuk kumaş, rahat kesim.',
                'price' => 399.90,
                'stock_quantity' => 100,
                'is_published' => true,
                'category_id' => $categories[1]->id,
            ],
            [
                'name' => 'Slim Fit Denim Ceket',
                'sku' => 'PRD-MOD-002',
                'description' => 'Mevsimlik şık ve dayanıklı denim kumaş ceket.',
                'price' => 1250.00,
                'stock_quantity' => 30,
                'is_published' => true,
                'category_id' => $categories[1]->id,
            ],
            [
                'name' => 'Ergonomik Çalışma Koltuğu',
                'sku' => 'PRD-EV-001',
                'description' => 'Bel destekli, nefes alabilir fileli çalışma koltuğu.',
                'price' => 4500.00,
                'stock_quantity' => 6,
                'is_published' => true,
                'category_id' => $categories[2]->id,
            ],
            [
                'name' => 'Paslanmaz Çelik Termos 750ml',
                'sku' => 'PRD-SPR-001',
                'description' => '24 saat soğuk, 12 saat sıcak tutma kapasitesi.',
                'price' => 650.00,
                'stock_quantity' => 60,
                'is_published' => true,
                'category_id' => $categories[3]->id,
            ],
        ];

        // Vitrinin dolu görünmesi için ek ürünler
        $more = [
            [0, 'Bluetooth Hoparlör Mini', 'PRD-ELK-003', 899.00, 34, 'Avuç içine sığan, 12 saat pil ömrüne sahip suya dayanıklı hoparlör.', ['Pil ömrü' => '12 saat', 'Bağlantı' => 'Bluetooth 5.3', 'Koruma' => 'IPX6']],
            [0, 'USB-C Şarj Adaptörü 65W', 'PRD-ELK-004', 749.90, 4, 'Dizüstü bilgisayar, tablet ve telefonu tek adaptörle hızlı şarj eder.', ['Güç' => '65W', 'Çıkış' => '2x USB-C, 1x USB-A']],
            [0, 'Kablosuz Mouse Sessiz', 'PRD-ELK-005', 449.00, 52, 'Tık sesi çıkarmayan tuşlar, 18 ay pil ömrü.', ['DPI' => '1000-4000', 'Pil' => '1x AA']],
            [0, 'Akıllı Priz Wi-Fi', 'PRD-ELK-006', 329.00, 0, 'Telefonundan açıp kapatabileceğin, enerji tüketimini ölçen priz.', ['Maks. yük' => '16A', 'Uygulama' => 'iOS ve Android']],
            [1, 'Yün Bere', 'PRD-MOD-003', 289.90, 70, 'Yumuşak merinos yününden, kaşındırmayan kışlık bere.', ['Malzeme' => '%100 merinos yün', 'Beden' => 'Standart']],
            [1, 'Keten Gömlek', 'PRD-MOD-004', 899.00, 25, 'Nefes alan keten kumaştan rahat kesim yazlık gömlek.', ['Malzeme' => '%100 keten', 'Kesim' => 'Regular']],
            [1, 'Kanvas Sırt Çantası', 'PRD-MOD-005', 1150.00, 3, 'Dizüstü bölmeli, suya dayanıklı kanvas çanta.', ['Hacim' => '22 L', 'Laptop bölmesi' => '15,6 inç']],
            [2, 'Seramik Kupa Seti (4\'lü)', 'PRD-EV-002', 520.00, 40, 'El yapımı görünümlü, bulaşık makinesinde yıkanabilir kupa seti.', ['Hacim' => '350 ml', 'Adet' => '4']],
            [2, 'Pamuklu Nevresim Takımı', 'PRD-EV-003', 1390.00, 18, 'Ranforce pamuk, çift kişilik nevresim takımı.', ['Ölçü' => 'Çift kişilik', 'Kumaş' => 'Ranforce']],
            [2, 'Masa Lambası LED', 'PRD-EV-004', 799.00, 22, 'Üç renk sıcaklığı ve kademeli parlaklık ayarı olan çalışma lambası.', ['Güç' => '8W', 'Renk sıcaklığı' => '3000K-6000K']],
            [3, 'Yoga Matı 6 mm', 'PRD-SPR-002', 590.00, 45, 'Kaymaz yüzeyli, taşıma askılı yoga ve pilates matı.', ['Kalınlık' => '6 mm', 'Ölçü' => '183 x 61 cm']],
            [3, 'Ayarlanabilir Dambıl Seti', 'PRD-SPR-003', 2350.00, 8, '2-20 kg arası ayarlanabilir, evde antrenman için dambıl seti.', ['Ağırlık' => '2-20 kg', 'Adet' => '2']],
        ];
        foreach ($more as [$categoryIndex, $name, $sku, $price, $stock, $description, $attributes]) {
            $productsData[] = [
                'name' => $name,
                'sku' => $sku,
                'description' => "<p>{$description}</p>",
                'price' => $price,
                'stock_quantity' => $stock,
                'is_published' => true,
                'category_id' => $categories[$categoryIndex]->id,
                'attributes' => $attributes,
            ];
        }

        $products = [];
        foreach ($productsData as $prod) {
            $products[] = Product::firstOrCreate(['sku' => $prod['sku']], $prod);
        }

        // 3a. Ürün görselleri: database/seeders/images/products/{ürün-adı}.webp
        // (tools/product_illustrations.py ile çizilmiş illüstrasyonlar)
        foreach (Product::doesntHave('images')->get() as $product) {
            $source = database_path('seeders/images/products/' . Str::slug($product->name) . '.webp');

            if (is_file($source)) {
                $path = 'products/' . Str::slug($product->name) . '.webp';
                Storage::disk('public')->put($path, file_get_contents($source));
                $product->images()->create(['path' => $path, 'sort_order' => 0]);
            }
        }

        // 3b. İndirim, kampanya ve kuponlar
        Product::where('sku', 'PRD-ELK-002')->update(['sale_price' => 1599.00]); // Mekanik Klavye
        Product::where('sku', 'PRD-MOD-002')->update(['sale_price' => 990.00]);  // Denim Ceket
        Product::where('sku', 'PRD-EV-004')->update(['sale_price' => 649.00]);   // Masa Lambası

        Campaign::firstOrCreate(['name' => 'Kış sporları haftası'], [
            'category_id' => $categories[3]->id, // Spor & Outdoor
            'discount_percent' => 20,
            'starts_at' => now()->subDays(2)->startOfDay(),
            'ends_at' => now()->addDays(30)->endOfDay(),
            'is_active' => true,
        ]);
        Campaign::firstOrCreate(['name' => 'Yeni yıl ev indirimi'], [
            'category_id' => $categories[2]->id, // Ev & Yaşam
            'discount_percent' => 15,
            'starts_at' => now()->addDays(10)->startOfDay(),
            'ends_at' => now()->addDays(25)->endOfDay(),
            'is_active' => true,
        ]);

        Coupon::firstOrCreate(['code' => 'HOSGELDIN10'], ['type' => 'percent', 'value' => 10, 'description' => 'İlk alışverişe özel %10']);
        Coupon::firstOrCreate(['code' => 'PERA150'], ['type' => 'fixed', 'value' => 150, 'description' => 'Bülten abonelerine 150 ₺']);
        Coupon::firstOrCreate(['code' => 'YAZ25'], ['type' => 'percent', 'value' => 25, 'description' => 'Geçen yaz kampanyası', 'is_active' => false]);

        // 4. Müşteriler ve Adresleri (name_surname alanı eklendi)
        $customersData = [
            [
                'name' => 'Ahmet Yılmaz',
                'email' => 'ahmet@example.com',
                'phone' => '05551112233',
                'address' => 'Kadıköy, İstanbul',
                'status' => 'active',
                'city' => 'İstanbul',
                'district' => 'Kadıköy',
                'full_address' => 'Moda Cad. No: 12 D: 4 Kadıköy/İstanbul',
            ],
            [
                'name' => 'Ayşe Kaya',
                'email' => 'ayse@example.com',
                'phone' => '05552223344',
                'address' => 'Çankaya, Ankara',
                'status' => 'active',
                'city' => 'Ankara',
                'district' => 'Çankaya',
                'full_address' => 'Tunalı Hilmi Cad. No: 45 D: 8 Çankaya/Ankara',
            ],
            [
                'name' => 'Mehmet Demir',
                'email' => 'mehmet@example.com',
                'phone' => '05553334455',
                'address' => 'Bornova, İzmir',
                'status' => 'active',
                'city' => 'İzmir',
                'district' => 'Bornova',
                'full_address' => 'Küçükpark Meydan No: 7 D: 2 Bornova/İzmir',
            ],
        ];

        $customers = [];
        foreach ($customersData as $c) {
            $customer = Customer::firstOrCreate(['email' => $c['email']], [
                'name' => $c['name'],
                'phone' => $c['phone'],
                'address' => $c['address'],
                'status' => $c['status'],
            ]);

            Address::firstOrCreate(['customer_id' => $customer->id], [
                'title' => 'Ev Adresi',
                'name_surname' => $c['name'],
                'phone' => $c['phone'],
                'city' => $c['city'],
                'district' => $c['district'],
                'full_address' => $c['full_address'],
                'is_default' => true,
            ]);

            $customers[] = $customer;
        }

        // 5. Siparişler ve Sipariş Kalemleri
        // Dashboard grafiklerinin anlamlı görünmesi için son 8 haftaya yayılmış
        // örnek siparişler oluşturulur. Sabit tohum sayesinde her seferinde aynı veri gelir.
        if (Order::exists()) {
            return;
        }

        mt_srand(2026);

        // Eski siparişler çoğunlukla tamamlanmış, yeni siparişler çoğunlukla beklemede olur
        $statusFor = function (int $daysAgo): string {
            $roll = mt_rand(1, 100);

            if ($daysAgo <= 3) {
                return $roll <= 60 ? 'Bekliyor' : ($roll <= 90 ? 'Onaylandı' : 'İptal');
            }
            if ($daysAgo <= 10) {
                return $roll <= 15 ? 'Bekliyor' : ($roll <= 45 ? 'Onaylandı' : ($roll <= 90 ? 'Kargoya Verildi' : 'İptal'));
            }

            return $roll <= 88 ? 'Tamamlandı' : 'İptal';
        };

        // Ürünlerin satılma ağırlıkları (tişört ve termos daha çok satar)
        $productWeights = [3, 2, 6, 2, 1, 4];
        $weightedProducts = [];
        foreach ($products as $i => $product) {
            $weightedProducts = array_merge($weightedProducts, array_fill(0, $productWeights[$i] ?? 1, $product));
        }

        $sequence = 1;
        for ($daysAgo = 55; $daysAgo >= 0; $daysAgo--) {
            // Zamanla hafifçe artan sipariş hacmi
            $ordersToday = mt_rand(0, 2) + intdiv(55 - $daysAgo, 20);

            for ($n = 0; $n < $ordersToday; $n++) {
                $createdAt = now()->subDays($daysAgo)->setTime(mt_rand(9, 21), mt_rand(0, 59));
                if ($createdAt->isFuture()) {
                    $createdAt = now()->subMinutes(mt_rand(5, 120));
                }

                $order = new Order([
                    'customer_id' => $customers[mt_rand(0, count($customers) - 1)]->id,
                    'order_number' => 'ORD-' . $createdAt->format('Ymd') . '-' . str_pad((string) $sequence++, 4, '0', STR_PAD_LEFT),
                    'total_amount' => 0,
                    'status' => $statusFor($daysAgo),
                ]);
                $order->created_at = $createdAt;
                $order->updated_at = $createdAt;
                $order->save();

                $total = 0;
                $lineCount = mt_rand(1, 3);
                $usedProductIds = [];

                for ($l = 0; $l < $lineCount; $l++) {
                    $product = $weightedProducts[mt_rand(0, count($weightedProducts) - 1)];
                    if (in_array($product->id, $usedProductIds, true)) {
                        continue;
                    }
                    $usedProductIds[] = $product->id;

                    $quantity = mt_rand(1, 3);
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'quantity' => $quantity,
                        'unit_price' => $product->price,
                    ]);
                    $total += $quantity * $product->price;
                }

                $order->total_amount = $total;
                $order->saveQuietly();
            }
        }
    }
}