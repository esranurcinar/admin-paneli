<?php

use App\Http\Middleware\RestrictDemoActions;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\UploadedFile;

beforeEach(function () {
    config([
        'demo.enabled' => true,
        'demo.accounts' => [
            ['role' => 'Süper Admin', 'email' => 'demo@pera.test', 'password' => 'demo-sifre'],
            ['role' => 'Depo Görevlisi', 'email' => '', 'password' => ''],
        ],
    ]);
});

test('demo kapalıyken giriş ekranında hesap bilgisi gönderilmez', function () {
    config(['demo.enabled' => false]);

    $this->get('/login')->assertInertia(fn ($page) => $page->where('demo', null));
});

test('demo açıkken giriş ekranında yalnızca dolu demo hesapları gösterilir', function () {
    $this->get('/login')->assertInertia(fn ($page) => $page
        ->has('demo.accounts', 1)
        ->where('demo.accounts.0.email', 'demo@pera.test')
    );
});

test('giriş yapmış kullanıcıya demo şifreleri gönderilmez', function () {
    $this->actingAs(User::factory()->superAdmin()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('demo.accounts', []));
});

test('demo modunda kullanıcı yönetimi ve şifre değişikliği kapalıdır', function () {
    $admin = User::factory()->superAdmin()->create();
    $other = User::factory()->warehouseOfficer()->create();
    $this->actingAs($admin);

    $this->post(route('users.store'), [
        'name' => 'X', 'email' => 'x@example.com', 'password' => 'secret12', 'password_confirmation' => 'secret12',
    ])->assertSessionHas('error', RestrictDemoActions::MESSAGE);
    $this->delete(route('users.destroy', $other))->assertSessionHas('error');
    $this->put(route('password.update'), [
        'current_password' => 'password', 'password' => 'yeni-sifre-123', 'password_confirmation' => 'yeni-sifre-123',
    ])->assertSessionHas('error');
    $this->delete(route('profile.destroy'), ['password' => 'password'])->assertSessionHas('error');

    expect(User::count())->toBe(2)
        ->and(User::where('email', 'x@example.com')->exists())->toBeFalse()
        ->and(Hash::check('password', $admin->fresh()->password))->toBeTrue();
});

test('demo modunda dosya yüklenemez ama diğer işlemler çalışır', function () {
    $this->actingAs(User::factory()->superAdmin()->create());

    $this->post(route('products.store'), [
        'name' => 'Görselli', 'price' => 10, 'stock_quantity' => 1,
        'images' => [UploadedFile::fake()->create('foto.jpg', 10, 'image/jpeg')],
    ])->assertSessionHas('error', RestrictDemoActions::MESSAGE);

    $this->post(route('products.store'), ['name' => 'Görselsiz', 'price' => 10, 'stock_quantity' => 1])
        ->assertSessionHasNoErrors();

    $this->post(route('categories.store'), ['name' => 'Yeni', 'is_active' => true, 'critical_stock_level' => 5])
        ->assertSessionHasNoErrors();

    expect(Product::pluck('name')->all())->toBe(['Görselsiz'])
        ->and(Category::count())->toBe(1);
});

test('engellenen Inertia isteği 303 ile geri döner ve mesaj gösterilir', function () {
    $this->actingAs(User::factory()->superAdmin()->create());

    $this->from(route('profile.edit'))
        ->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => \Inertia\Inertia::getVersion() ?? ''])
        ->put(route('password.update'), ['current_password' => 'password', 'password' => 'x', 'password_confirmation' => 'x'])
        ->assertStatus(303)
        ->assertRedirect(route('profile.edit'));
});
