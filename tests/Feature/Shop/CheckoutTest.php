<?php

use App\Models\Address;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    config(['shop.free_shipping_threshold' => 1000, 'shop.shipping_fee' => 49.90]);

    $this->headphones = Product::create(['name' => 'Kulaklık', 'sku' => 'K-1', 'price' => 300, 'stock_quantity' => 5, 'is_published' => true]);
    $this->mug = Product::create(['name' => 'Kupa', 'sku' => 'M-1', 'price' => 100, 'stock_quantity' => 10, 'is_published' => true]);
});

function addToCart(Product $product, int $quantity): void
{
    test()->post(route('shop.cart.store'), ['product_id' => $product->id, 'quantity' => $quantity]);
}

function checkoutData(array $overrides = []): array
{
    return array_merge([
        'name' => 'Elif Şahin',
        'email' => 'elif@example.com',
        'phone' => '0532 444 55 66',
        'city' => 'İzmir',
        'district' => 'Karşıyaka',
        'full_address' => 'Bostanlı Mah. 1234 Sk. No: 5',
        'payment_method' => 'kapida_odeme',
        'note' => 'Zile basmayın',
    ], $overrides);
}

test('boş sepetle ödeme sayfası sepete yönlendirir', function () {
    $this->get(route('shop.checkout'))->assertRedirect(route('shop.cart'));
    $this->post(route('shop.checkout.store'), checkoutData())->assertRedirect(route('shop.cart'));

    expect(Order::count())->toBe(0);
});

test('misafir sipariş verebilir: müşteri, adres, sipariş ve kalemler oluşur, stok düşer', function () {
    addToCart($this->headphones, 2);
    addToCart($this->mug, 1);

    $response = $this->post(route('shop.checkout.store'), checkoutData());

    $order = Order::sole();
    $response->assertRedirect(route('shop.order.complete', $order->order_number));

    expect($order->status)->toBe('Bekliyor')
        ->and($order->source)->toBe('web')
        ->and($order->payment_method)->toBe('kapida_odeme')
        ->and($order->note)->toBe('Zile basmayın')
        ->and((float) $order->shipping_fee)->toBe(49.9)          // 700 ₺ < 1000 ₺
        ->and((float) $order->total_amount)->toBe(749.9)
        ->and($order->shipping_address)->toContain('Bostanlı Mah.')->toContain('Karşıyaka / İzmir')
        ->and($order->items)->toHaveCount(2)
        ->and($order->customer->email)->toBe('elif@example.com')
        ->and(Address::where('customer_id', $order->customer_id)->count())->toBe(1)
        ->and($this->headphones->fresh()->stock_quantity)->toBe(3)
        ->and($this->mug->fresh()->stock_quantity)->toBe(9);

    // Sepet boşalır
    expect(session('cart.items', []))->toBe([]);
});

test('sipariş sonrası onay sayfası açılır, başka bir oturum açamaz', function () {
    addToCart($this->mug, 1);
    $this->post(route('shop.checkout.store'), checkoutData(['payment_method' => 'havale']));
    $number = Order::sole()->order_number;

    $this->get(route('shop.order.complete', $number))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/OrderComplete')
            ->where('order.number', $number)
            ->where('order.payment_method_label', 'Havale / EFT')
            ->has('bank.iban')
        );

    // Yeni bir oturumda (başka bir ziyaretçi) sipariş bilgileri görünmez
    $this->flushSession();
    $this->get(route('shop.order.complete', $number))->assertNotFound();
});

test('fiyat istemciden alınmaz, sepet anındaki veritabanı fiyatı kullanılır', function () {
    addToCart($this->headphones, 1);

    // İstemci fiyat göndermeye çalışsa bile yok sayılır
    $this->post(route('shop.checkout.store'), checkoutData(['price' => 1, 'total_amount' => 1]));

    expect((float) Order::sole()->items->first()->unit_price)->toBe(300.0);
});

test('stok ödeme anında yetmiyorsa sipariş oluşmaz ve hiçbir stok değişmez', function () {
    addToCart($this->headphones, 2);
    addToCart($this->mug, 3);

    // Başka bir müşteri bu arada kulaklıkların çoğunu almış olsun
    $this->headphones->update(['stock_quantity' => 1]);

    $this->post(route('shop.checkout.store'), checkoutData())
        ->assertSessionHasErrors(['items']);

    expect(Order::count())->toBe(0)
        ->and(Customer::count())->toBe(0)
        ->and($this->headphones->fresh()->stock_quantity)->toBe(1)
        ->and($this->mug->fresh()->stock_quantity)->toBe(10)
        ->and(session('cart.items'))->not->toBe([]);
});

test('aynı e-postayla gelen misafir mevcut müşteri kaydına bağlanır', function () {
    $existing = Customer::create(['name' => 'Elif Şahin', 'email' => 'elif@example.com']);

    addToCart($this->mug, 1);
    $this->post(route('shop.checkout.store'), checkoutData(['email' => 'ELIF@example.com']));

    expect(Customer::count())->toBe(1)
        ->and(Order::sole()->customer_id)->toBe($existing->id);
});

test('ödeme formu doğrulanır', function (array $data, string $field) {
    addToCart($this->mug, 1);

    $this->post(route('shop.checkout.store'), checkoutData($data))
        ->assertSessionHasErrors($field);

    expect(Order::count())->toBe(0);
})->with([
    'ad boş' => [['name' => ''], 'name'],
    'e-posta geçersiz' => [['email' => 'elif'], 'email'],
    'telefon harf içeriyor' => [['phone' => 'telefonum yok'], 'phone'],
    'telefon çok kısa' => [['phone' => '0532'], 'phone'],
    'adres boş' => [['full_address' => ''], 'full_address'],
    'tanımsız ödeme yöntemi' => [['payment_method' => 'kredi_karti'], 'payment_method'],
]);

test('ödeme adımı dakikada 10 denemeyle sınırlıdır', function () {
    foreach (range(1, 10) as $i) {
        $this->post(route('shop.checkout.store'), checkoutData(['email' => 'gecersiz']));
    }

    $this->post(route('shop.checkout.store'), checkoutData())->assertStatus(429);
});

test('web siparişi panelde görünür ve iptal edilince stok geri gelir', function () {
    addToCart($this->headphones, 2);
    $this->post(route('shop.checkout.store'), checkoutData());
    $order = Order::sole();

    expect($this->headphones->fresh()->stock_quantity)->toBe(3);

    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->patch(route('orders.updateStatus', $order), ['status' => 'İptal'])
        ->assertSessionHasNoErrors();

    expect($this->headphones->fresh()->stock_quantity)->toBe(5)
        ->and($order->fresh()->status)->toBe('İptal');
});
