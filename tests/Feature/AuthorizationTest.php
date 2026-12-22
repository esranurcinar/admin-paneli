<?php

/*
| Rol tabanlı yetkilendirme kuralları (README > Roller):
|
| Süper Admin    : tüm modüller
| Depo Görevlisi : siparişleri ve ürünleri görüntüleme, sipariş durumu güncelleme
| Rolsüz hesap   : panele giremez
*/

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
    $this->product = Product::create([
        'name' => 'Kulaklık',
        'sku' => 'PRD-TEST-001',
        'price' => 100,
        'stock_quantity' => 20,
        'category_id' => $this->category->id,
    ]);
    $this->customer = Customer::create(['name' => 'Ayşe Demir', 'email' => 'ayse@example.com']);
    $this->order = Order::create([
        'customer_id' => $this->customer->id,
        'order_number' => 'ORD-TEST-1',
        'total_amount' => 100,
    ]);
});

/** Rota adı => parametre üreten closure. */
function panelRoute(string $name, ?Closure $params = null): Closure
{
    return fn () => route($name, $params ? $params->call(test()) : []);
}

function sharedPages(): array
{
    return [
        'dashboard' => [panelRoute('dashboard')],
        'ürün listesi' => [panelRoute('products.index')],
        'sipariş listesi' => [panelRoute('orders.index')],
        'sipariş detayı' => [panelRoute('orders.show', fn () => $this->order)],
    ];
}

function superAdminPages(): array
{
    return [
        'kategori listesi' => [panelRoute('categories.index')],
        'kategori ekleme' => [panelRoute('categories.create')],
        'kategori düzenleme' => [panelRoute('categories.edit', fn () => $this->category)],
        'ürün ekleme' => [panelRoute('products.create')],
        'ürün düzenleme' => [panelRoute('products.edit', fn () => $this->product)],
        'sipariş oluşturma' => [panelRoute('orders.create')],
        'müşteri listesi' => [panelRoute('customers.index')],
        'müşteri ekleme' => [panelRoute('customers.create')],
        'müşteri düzenleme' => [panelRoute('customers.edit', fn () => $this->customer)],
        'kullanıcı listesi' => [panelRoute('users.index')],
        'kullanıcı ekleme' => [panelRoute('users.create')],
        'kampanya listesi' => [panelRoute('campaigns.index')],
        'kampanya ekleme' => [panelRoute('campaigns.create')],
        'kupon listesi' => [panelRoute('coupons.index')],
        'kupon ekleme' => [panelRoute('coupons.create')],
    ];
}

dataset('her iki rolün görebildiği sayfalar', fn () => sharedPages());
dataset('yalnızca Süper Admin sayfaları', fn () => superAdminPages());
dataset('tüm panel sayfaları', fn () => [...sharedPages(), ...superAdminPages()]);

// --- Misafir -------------------------------------------------------------

test('misafir panel sayfalarına giremez, girişe yönlendirilir', function (Closure $url) {
    $this->get($url())->assertRedirect('/login');
})->with('tüm panel sayfaları');

// --- Rolsüz hesap --------------------------------------------------------

test('rolü olmayan hesap panele giremez', function (Closure $url) {
    $this->actingAs(User::factory()->create())
        ->get($url())
        ->assertForbidden();
})->with('her iki rolün görebildiği sayfalar');

// --- Süper Admin ---------------------------------------------------------

test('Süper Admin tüm sayfaları açabilir', function (Closure $url) {
    $this->actingAs(User::factory()->superAdmin()->create())
        ->get($url())
        ->assertOk();
})->with('tüm panel sayfaları');

// --- Depo Görevlisi ------------------------------------------------------

test('Depo Görevlisi sipariş ve ürün sayfalarını görebilir', function (Closure $url) {
    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->get($url())
        ->assertOk();
})->with('her iki rolün görebildiği sayfalar');

test('Depo Görevlisi yönetim sayfalarına giremez', function (Closure $url) {
    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->get($url())
        ->assertForbidden();
})->with('yalnızca Süper Admin sayfaları');

test('Depo Görevlisi sipariş durumunu güncelleyebilir', function () {
    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->patch(route('orders.updateStatus', $this->order), ['status' => 'Kargoya Verildi'])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($this->order->fresh()->status)->toBe('Kargoya Verildi');
});

test('Depo Görevlisi veri değiştiren yönetim işlemlerini yapamaz', function () {
    $officer = User::factory()->warehouseOfficer()->create();
    $this->actingAs($officer);

    $this->post(route('categories.store'), ['name' => 'Yeni', 'is_active' => true, 'critical_stock_level' => 5])
        ->assertForbidden();
    $this->post(route('customers.store'), ['name' => 'X', 'email' => 'x@example.com', 'status' => 'active'])
        ->assertForbidden();
    $this->delete(route('customers.destroy', $this->customer))->assertForbidden();
    $this->put(route('products.update', $this->product), ['name' => 'Değişti'])->assertForbidden();
    $this->delete(route('products.destroy', $this->product))->assertForbidden();
    $this->post(route('orders.store'), [])->assertForbidden();
    $this->post(route('users.store'), [
        'name' => 'Sızma', 'email' => 'sizma@example.com',
        'password' => 'secret12', 'password_confirmation' => 'secret12', 'role' => 'Süper Admin',
    ])->assertForbidden();

    // Hiçbir şey değişmemiş olmalı
    expect(Category::count())->toBe(1)
        ->and(Customer::count())->toBe(1)
        ->and($this->product->fresh()->name)->toBe('Kulaklık')
        ->and(User::where('email', 'sizma@example.com')->exists())->toBeFalse();
});

test('Depo Görevlisinin menüsünde yönetim bağlantıları görünmez', function () {
    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->where('auth.isSuperAdmin', false)
            ->where('isSuperAdmin', false)
        );
});
