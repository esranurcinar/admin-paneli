<?php

use App\Models\Campaign;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    config(['shop.free_shipping_threshold' => 1000, 'shop.shipping_fee' => 49.90]);

    $this->sport = Category::create(['name' => 'Spor', 'slug' => 'spor']);
    $this->mat = Product::create(['name' => 'Yoga Matı', 'sku' => 'Y-1', 'price' => 500, 'stock_quantity' => 10, 'is_published' => true, 'category_id' => $this->sport->id]);
});

function campaign(array $overrides = []): Campaign
{
    return Campaign::create(array_merge([
        'name' => 'Kış sporları',
        'category_id' => test()->sport->id,
        'discount_percent' => 20,
        'starts_at' => now()->subDay(),
        'ends_at' => now()->addDay(),
        'is_active' => true,
    ], $overrides));
}

function cardFor(Product $product)
{
    return test()->get(route('shop.product', $product->fresh()->slug));
}

// --- Ürün indirimi ve kampanya --------------------------------------------

test('indirimli fiyatı olan ürün indirimli fiyattan satılır, eski fiyat da gösterilir', function () {
    $this->mat->update(['sale_price' => 400]);

    cardFor($this->mat)->assertInertia(fn ($page) => $page
        ->where('product.price', 400)
        ->where('product.original_price', 500)
        ->where('product.discount_percent', 20)
    );
});

test('yürüyen kategori kampanyası ürün fiyatına uygulanır', function () {
    campaign(['discount_percent' => 30]);

    cardFor($this->mat)->assertInertia(fn ($page) => $page
        ->where('product.price', 350)
        ->where('product.campaign', 'Kış sporları')
    );
});

test('kampanya alt kategorilerdeki ürünleri de kapsar', function () {
    $yoga = Category::create(['name' => 'Yoga', 'slug' => 'yoga', 'parent_id' => $this->sport->id]);
    $this->mat->update(['category_id' => $yoga->id]);
    campaign();

    cardFor($this->mat)->assertInertia(fn ($page) => $page->where('product.price', 400));
});

test('başlamamış, bitmiş ya da kapalı kampanya uygulanmaz', function (array $overrides) {
    campaign($overrides);

    cardFor($this->mat)->assertInertia(fn ($page) => $page
        ->where('product.price', 500)
        ->where('product.original_price', null)
    );
})->with([
    'henüz başlamadı' => [['starts_at' => now()->addDay(), 'ends_at' => now()->addDays(5)]],
    'sona erdi' => [['starts_at' => now()->subDays(5), 'ends_at' => now()->subDay()]],
    'kapalı' => [['is_active' => false]],
]);

test('indirimler üst üste binmez, en düşük fiyat geçerli olur', function () {
    $this->mat->update(['sale_price' => 450]);   // %10
    campaign(['discount_percent' => 20]);         // 400

    cardFor($this->mat)->assertInertia(fn ($page) => $page->where('product.price', 400));

    $this->mat->update(['sale_price' => 300]);   // ürün indirimi daha avantajlı
    cardFor($this->mat)->assertInertia(fn ($page) => $page
        ->where('product.price', 300)
        ->where('product.campaign', null)
    );
});

test('aynı kategoride birden fazla kampanya varsa en yüksek indirim uygulanır', function () {
    campaign(['name' => 'Küçük', 'discount_percent' => 10]);
    campaign(['name' => 'Büyük', 'discount_percent' => 25]);

    cardFor($this->mat)->assertInertia(fn ($page) => $page->where('product.price', 375)->where('product.campaign', 'Büyük'));
});

test('siparişte kampanyalı fiyat kaydedilir', function () {
    campaign();

    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 2]);
    $this->post(route('shop.checkout.store'), [
        'name' => 'Can', 'email' => 'can@example.com', 'phone' => '05551112233',
        'city' => 'Bursa', 'district' => 'Nilüfer', 'full_address' => 'Adres 1', 'payment_method' => 'kapida_odeme',
    ]);

    $order = Order::sole();
    expect((float) $order->items->first()->unit_price)->toBe(400.0)
        ->and((float) $order->total_amount)->toBe(849.9); // 800 + kargo
});

test('ana sayfada yürüyen kampanyalar duyurulur', function () {
    campaign();
    campaign(['name' => 'Gelecek', 'starts_at' => now()->addWeek(), 'ends_at' => now()->addWeeks(2)]);

    $this->get('/')->assertInertia(fn ($page) => $page
        ->has('campaigns', 1)
        ->where('campaigns.0.name', 'Kış sporları')
        ->where('campaigns.0.category.slug', 'spor')
    );
});

// --- Kupon ---------------------------------------------------------------

test('yüzde kuponu sepete uygulanır, kod büyük/küçük harf duyarsızdır', function () {
    Coupon::create(['code' => 'HOSGELDIN10', 'type' => 'percent', 'value' => 10]);
    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 2]); // 1000

    $this->post(route('shop.cart.coupon.apply'), ['code' => ' hosgeldin10 '])
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $this->get(route('shop.cart'))->assertInertia(fn ($page) => $page
        ->where('totals.subtotal', 1000)
        ->where('totals.discount', 100)
        ->where('totals.shipping_fee', 49.9) // indirim sonrası 900 < 1000 eşik
        ->where('totals.total', 949.9)
        ->where('totals.coupon.code', 'HOSGELDIN10')
    );
});

test('sabit tutarlı kupon sepet tutarını aşamaz', function () {
    Coupon::create(['code' => 'DEV', 'type' => 'fixed', 'value' => 5000]);
    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 1]); // 500
    $this->post(route('shop.cart.coupon.apply'), ['code' => 'DEV']);

    $this->get(route('shop.cart'))->assertInertia(fn ($page) => $page
        ->where('totals.discount', 500)
        ->where('totals.total', 49.9)
    );
});

test('geçersiz ya da pasif kupon reddedilir', function () {
    Coupon::create(['code' => 'ESKI', 'type' => 'percent', 'value' => 50, 'is_active' => false]);
    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 1]);

    $this->post(route('shop.cart.coupon.apply'), ['code' => 'YOKBOYLE'])
        ->assertSessionHasErrors(['code' => 'Bu kupon kodu geçerli değil.']);
    $this->post(route('shop.cart.coupon.apply'), ['code' => 'ESKI'])
        ->assertSessionHasErrors('code');

    expect(session('cart.coupon'))->toBeNull();
});

test('boş sepete kupon uygulanamaz', function () {
    Coupon::create(['code' => 'HOSGELDIN10', 'type' => 'percent', 'value' => 10]);

    $this->post(route('shop.cart.coupon.apply'), ['code' => 'HOSGELDIN10'])
        ->assertSessionHasErrors('code');
});

test('kupon sepetteyken pasif yapılırsa sepetten ve siparişten düşer', function () {
    $coupon = Coupon::create(['code' => 'HOSGELDIN10', 'type' => 'percent', 'value' => 10]);
    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 1]);
    $this->post(route('shop.cart.coupon.apply'), ['code' => 'HOSGELDIN10']);

    $coupon->update(['is_active' => false]);

    $this->get(route('shop.cart'))->assertInertia(fn ($page) => $page
        ->where('totals.discount', 0)
        ->where('totals.coupon', null)
    );
});

test('kupon siparişe kaydedilir ve kampanyalı fiyatın üzerine uygulanır', function () {
    campaign(); // 500 -> 400
    Coupon::create(['code' => 'PERA150', 'type' => 'fixed', 'value' => 150]);

    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 3]); // 1200
    $this->post(route('shop.cart.coupon.apply'), ['code' => 'PERA150']);
    $this->post(route('shop.checkout.store'), [
        'name' => 'Can', 'email' => 'can@example.com', 'phone' => '05551112233',
        'city' => 'Bursa', 'district' => 'Nilüfer', 'full_address' => 'Adres 1', 'payment_method' => 'havale',
    ]);

    $order = Order::sole();
    expect($order->coupon_code)->toBe('PERA150')
        ->and((float) $order->discount_amount)->toBe(150.0)
        ->and((float) $order->shipping_fee)->toBe(0.0)   // 1050 >= 1000
        ->and((float) $order->total_amount)->toBe(1050.0)
        ->and(session('cart.coupon'))->toBeNull();
});

test('kupon uygulama dakikada 10 denemeyle sınırlıdır', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->mat->id, 'quantity' => 1]);

    foreach (range(1, 10) as $i) {
        $this->post(route('shop.cart.coupon.apply'), ['code' => "DENEME{$i}"]);
    }

    $this->post(route('shop.cart.coupon.apply'), ['code' => 'SON'])->assertStatus(429);
});

// --- Panel ---------------------------------------------------------------

test('Süper Admin kampanya ve kupon oluşturabilir', function () {
    $this->actingAs(User::factory()->superAdmin()->create());

    $this->post(route('campaigns.store'), [
        'name' => 'Yeni yıl', 'category_id' => $this->sport->id, 'discount_percent' => 15,
        'starts_at' => now()->toDateTimeString(), 'ends_at' => now()->addWeek()->toDateTimeString(), 'is_active' => true,
    ])->assertRedirect(route('campaigns.index'));

    $this->post(route('coupons.store'), ['code' => 'yeniyil 20', 'type' => 'percent', 'value' => 20, 'is_active' => true])
        ->assertRedirect(route('coupons.index'));

    expect(Campaign::sole()->discount_percent)->toBe(15)
        ->and(Coupon::sole()->code)->toBe('YENIYIL20');
});

test('kampanya ve kupon kuralları doğrulanır', function () {
    $this->actingAs(User::factory()->superAdmin()->create());
    Coupon::create(['code' => 'VAR', 'type' => 'fixed', 'value' => 10]);

    $this->post(route('campaigns.store'), [
        'name' => 'Hatalı', 'category_id' => $this->sport->id, 'discount_percent' => 95,
        'starts_at' => now()->addWeek()->toDateTimeString(), 'ends_at' => now()->toDateTimeString(), 'is_active' => true,
    ])->assertSessionHasErrors(['discount_percent', 'ends_at']);

    $this->post(route('coupons.store'), ['code' => 'var', 'type' => 'percent', 'value' => 150, 'is_active' => true])
        ->assertSessionHasErrors(['code', 'value']);
});

test('siparişte kullanılmış kupon silinemez', function () {
    $this->actingAs(User::factory()->superAdmin()->create());
    $coupon = Coupon::create(['code' => 'KULLANILDI', 'type' => 'fixed', 'value' => 10]);
    $customer = \App\Models\Customer::create(['name' => 'A', 'email' => 'a@example.com']);
    Order::create(['customer_id' => $customer->id, 'order_number' => 'ORD-X', 'coupon_code' => 'KULLANILDI']);

    $this->delete(route('coupons.destroy', $coupon))->assertSessionHas('error');

    expect(Coupon::count())->toBe(1);
});

test('indirimli fiyat normal fiyattan yüksek olamaz', function () {
    $this->actingAs(User::factory()->superAdmin()->create());

    $this->put(route('products.update', $this->mat), [
        'name' => 'Yoga Matı', 'sku' => 'Y-1', 'price' => 500, 'sale_price' => 600, 'stock_quantity' => 10,
    ])->assertSessionHasErrors(['sale_price' => 'İndirimli fiyat normal fiyattan düşük olmalı.']);
});
