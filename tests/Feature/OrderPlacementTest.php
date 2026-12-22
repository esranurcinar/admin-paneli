<?php

/*
| Panelden sipariş oluşturma ve sipariş durumu kuralları.
| Vitrinle aynı servisi (OrderPlacer) kullanır.
*/

use App\Models\Address;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->superAdmin()->create());

    $this->customer = Customer::create(['name' => 'Ayşe', 'email' => 'ayse@example.com']);
    $this->address = Address::create([
        'customer_id' => $this->customer->id, 'title' => 'Ev', 'name_surname' => 'Ayşe Demir',
        'phone' => '05550000000', 'city' => 'Ankara', 'district' => 'Çankaya', 'full_address' => 'Tunalı Hilmi Cad. 1',
    ]);
    $this->product = Product::create(['name' => 'Termos', 'sku' => 'T-1', 'price' => 150, 'stock_quantity' => 3, 'is_published' => true]);
});

function panelOrder(array $overrides = []): array
{
    return array_merge([
        'customer_id' => test()->customer->id,
        'address_id' => test()->address->id,
        'items' => [['product_id' => test()->product->id, 'quantity' => 2]],
    ], $overrides);
}

test('panelden sipariş oluşturulunca stok düşer ve adres siparişe kaydedilir', function () {
    $this->post(route('orders.store'), panelOrder())->assertRedirect(route('orders.index'));

    $order = Order::sole();

    expect($this->product->fresh()->stock_quantity)->toBe(1)
        ->and((float) $order->total_amount)->toBe(300.0)
        ->and($order->source)->toBe('panel')
        ->and($order->shipping_address)->toContain('Tunalı Hilmi Cad. 1')->toContain('Çankaya / Ankara');
});

test('adres sonradan değişse de siparişteki adres değişmez', function () {
    $this->post(route('orders.store'), panelOrder());

    $this->address->update(['full_address' => 'Yeni adres']);

    expect(Order::sole()->shipping_address)->toContain('Tunalı Hilmi Cad. 1')->not->toContain('Yeni adres');
});

test('stoktan fazla ürünle sipariş oluşturulamaz', function () {
    $this->post(route('orders.store'), panelOrder(['items' => [['product_id' => $this->product->id, 'quantity' => 5]]]))
        ->assertSessionHasErrors(['items' => 'Termos için stokta yalnızca 3 adet var.']);

    expect(Order::count())->toBe(0)
        ->and($this->product->fresh()->stock_quantity)->toBe(3);
});

test('aynı ürün iki satırda gelirse adetler toplanarak stok kontrol edilir', function () {
    $this->post(route('orders.store'), panelOrder(['items' => [
        ['product_id' => $this->product->id, 'quantity' => 2],
        ['product_id' => $this->product->id, 'quantity' => 2],
    ]]))->assertSessionHasErrors('items');

    expect($this->product->fresh()->stock_quantity)->toBe(3);
});

test('başka müşteriye ait adresle sipariş oluşturulamaz', function () {
    $stranger = Customer::create(['name' => 'Yabancı', 'email' => 'y@example.com']);

    $this->post(route('orders.store'), panelOrder(['customer_id' => $stranger->id]))
        ->assertSessionHasErrors('address_id');

    expect(Order::count())->toBe(0);
});

test('iptal edilen sipariş stoğu geri ekler ve yeniden açılamaz', function () {
    $this->post(route('orders.store'), panelOrder());
    $order = Order::sole();

    $this->patch(route('orders.updateStatus', $order), ['status' => 'İptal']);
    expect($this->product->fresh()->stock_quantity)->toBe(3);

    $this->patch(route('orders.updateStatus', $order), ['status' => 'Bekliyor'])
        ->assertSessionHasErrors('status');

    expect($order->fresh()->status)->toBe('İptal')
        ->and($this->product->fresh()->stock_quantity)->toBe(3);
});

test('iptal dışındaki durum değişiklikleri stoğu etkilemez', function () {
    $this->post(route('orders.store'), panelOrder());
    $order = Order::sole();

    foreach (['Onaylandı', 'Kargoya Verildi', 'Tamamlandı'] as $status) {
        $this->patch(route('orders.updateStatus', $order), ['status' => $status]);
    }

    expect($order->fresh()->status)->toBe('Tamamlandı')
        ->and($this->product->fresh()->stock_quantity)->toBe(1);
});
