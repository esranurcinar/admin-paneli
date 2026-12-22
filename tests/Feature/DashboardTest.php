<?php

use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Carbon;

beforeEach(function () {
    // Çarşamba: haftanın ortası, hafta sınırları test edilebilir
    Carbon::setTestNow('2026-12-23 12:00:00');

    $this->customer = Customer::create(['name' => 'Test Müşteri', 'email' => 'test@example.com']);
    $this->sequence = 0;
});

afterEach(fn () => Carbon::setTestNow());

function makeOrder(string $status = 'Tamamlandı', ?string $createdAt = null, array $items = [], float $total = 100): Order
{
    $order = new Order([
        'customer_id' => test()->customer->id,
        'order_number' => 'ORD-' . ++test()->sequence,
        'status' => $status,
        'total_amount' => $total,
    ]);
    $order->created_at = $createdAt ?? now();
    $order->save();

    foreach ($items as [$product, $quantity]) {
        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => $quantity,
            'unit_price' => $product->price,
        ]);
    }

    return $order;
}

function makeProduct(string $name): Product
{
    return Product::create(['name' => $name, 'sku' => 'SKU-' . $name, 'price' => 10, 'stock_quantity' => 50]);
}

test('haftalık trend son 8 haftayı doğru gruplar', function () {
    makeOrder(createdAt: '2026-12-21 00:05:00'); // bu haftanın pazartesisi
    makeOrder(createdAt: '2026-12-23 09:00:00'); // bugün
    makeOrder(createdAt: '2026-12-20 23:55:00'); // geçen haftanın pazarı
    makeOrder(createdAt: '2026-11-02 10:00:00'); // 8 hafta önceki pazartesi (ilk hafta)
    makeOrder(createdAt: '2026-11-01 10:00:00'); // aralığın dışında

    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->has('charts.weeklyOrders', 8)
            ->where('charts.weeklyOrders.0.week', '2026-11-02')
            ->where('charts.weeklyOrders.0.orders', 1)
            ->where('charts.weeklyOrders.6.week', '2026-12-14')
            ->where('charts.weeklyOrders.6.orders', 1)
            ->where('charts.weeklyOrders.6.isCurrentWeek', false)
            ->where('charts.weeklyOrders.7.week', '2026-12-21')
            ->where('charts.weeklyOrders.7.label', 'Bu hafta')
            ->where('charts.weeklyOrders.7.orders', 2)
            ->where('charts.weeklyOrders.7.isCurrentWeek', true)
        );
});

test('sipariş olmayan haftalar sıfır olarak gelir', function () {
    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->has('charts.weeklyOrders', 8)
            ->where('charts.weeklyOrders', fn ($weeks) => collect($weeks)->sum('orders') === 0)
        );
});

test('durum dağılımı tüm durumları sabit sırayla ve doğru sayılarla verir', function () {
    makeOrder('Bekliyor');
    makeOrder('Bekliyor');
    makeOrder('Tamamlandı');
    makeOrder('İptal');

    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('charts.statusDistribution', [
            ['status' => 'Bekliyor', 'count' => 2],
            ['status' => 'Onaylandı', 'count' => 0],
            ['status' => 'Kargoya Verildi', 'count' => 0],
            ['status' => 'Tamamlandı', 'count' => 1],
            ['status' => 'İptal', 'count' => 1],
        ]));
});

test('en çok satanlar adede göre sıralanır ve iptal edilen siparişler sayılmaz', function () {
    $tshirt = makeProduct('Tişört');
    $mug = makeProduct('Kupa');
    $cap = makeProduct('Şapka');

    makeOrder('Tamamlandı', items: [[$tshirt, 3], [$mug, 1]]);
    makeOrder('Bekliyor', items: [[$tshirt, 2], [$cap, 2]]);
    makeOrder('İptal', items: [[$mug, 50]]); // sayılmamalı

    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('charts.topProducts', [
            ['id' => $tshirt->id, 'name' => 'Tişört', 'quantity' => 5],
            ['id' => $cap->id, 'name' => 'Şapka', 'quantity' => 2],
            ['id' => $mug->id, 'name' => 'Kupa', 'quantity' => 1],
        ]));
});

test('en çok satanlar listesi en fazla 5 ürün içerir', function () {
    foreach (range(1, 7) as $i) {
        makeOrder(items: [[makeProduct("Ürün {$i}"), $i]]);
    }

    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->has('charts.topProducts', 5)
            ->where('charts.topProducts.0.name', 'Ürün 7')
        );
});

test('aylık ciro yalnızca onaylanmış ve sonrası siparişleri sayar', function () {
    makeOrder('Onaylandı', total: 100);
    makeOrder('Tamamlandı', total: 250);
    makeOrder('Bekliyor', total: 1000);
    makeOrder('İptal', total: 1000);
    makeOrder('Tamamlandı', createdAt: '2026-11-15 10:00:00', total: 5000); // geçen ay

    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->where('stats.monthlySales', fn ($value) => (float) $value === 350.0)
            ->where('stats.pendingOrders', 1)
        );
});

test('Depo Görevlisi ciro ve müşteri sayısını göremez ama grafikleri görür', function () {
    makeOrder('Tamamlandı', total: 999);

    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->missing('stats.monthlySales')
            ->missing('stats.totalCustomers')
            ->has('charts.weeklyOrders', 8)
            ->has('charts.statusDistribution', 5)
        );
});

test('kritik stok listesi kategori eşiğini kullanır', function () {
    $category = \App\Models\Category::create(['name' => 'Spor', 'slug' => 'spor', 'critical_stock_level' => 30]);
    Product::create(['name' => 'Kategori eşiği altında', 'sku' => 'A', 'price' => 1, 'stock_quantity' => 25, 'category_id' => $category->id]);
    Product::create(['name' => 'Kategorisiz, 10 üstü', 'sku' => 'B', 'price' => 1, 'stock_quantity' => 25]);
    Product::create(['name' => 'Kategorisiz, 10 altı', 'sku' => 'C', 'price' => 1, 'stock_quantity' => 3]);

    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->has('criticalStockProducts', 2)
            ->where('criticalStockProducts.0.name', 'Kategorisiz, 10 altı')
            ->where('criticalStockProducts.1.name', 'Kategori eşiği altında')
        );
});
