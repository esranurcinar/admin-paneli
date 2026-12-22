<?php

use App\Http\Controllers\CampaignController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Shop;
use App\Http\Controllers\UserController;
use App\Http\Middleware\ShareShopData;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Vitrin (herkese açık mağaza)
|--------------------------------------------------------------------------
*/
Route::middleware(ShareShopData::class)->name('shop.')->group(function () {
    Route::get('/', Shop\HomeController::class)->name('home');
    Route::get('/urunler', [Shop\CatalogController::class, 'index'])->name('catalog');
    Route::get('/kategori/{category:slug}', [Shop\CatalogController::class, 'index'])->name('category');
    Route::get('/urun/{slug}', [Shop\ProductController::class, 'show'])->name('product');

    Route::get('/sepet', [Shop\CartController::class, 'index'])->name('cart');
    Route::post('/sepet', [Shop\CartController::class, 'store'])->name('cart.store');
    Route::patch('/sepet/{product}', [Shop\CartController::class, 'update'])->name('cart.update');
    Route::delete('/sepet/{product}', [Shop\CartController::class, 'destroy'])
        ->whereNumber('product')
        ->name('cart.destroy');
    Route::post('/sepet/kupon', [Shop\CartController::class, 'applyCoupon'])
        ->middleware('throttle:10,1') // kupon kodu tahminine karşı
        ->name('cart.coupon.apply');
    Route::delete('/sepet/kupon', [Shop\CartController::class, 'removeCoupon'])->name('cart.coupon.remove');

    Route::get('/odeme', [Shop\CheckoutController::class, 'show'])->name('checkout');
    Route::post('/odeme', [Shop\CheckoutController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('checkout.store');
    Route::get('/siparis/{orderNumber}', [Shop\CheckoutController::class, 'complete'])->name('order.complete');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

/*
|--------------------------------------------------------------------------
| Panel rotaları
|--------------------------------------------------------------------------
| Rolü olmayan kullanıcılar panele giremez.
|
| Süper Admin        : tüm modüller
| Depo Görevlisi     : siparişleri ve ürünleri görüntüleme, sipariş durumu güncelleme
*/
Route::middleware(['auth', 'verified', 'role:Süper Admin|warehouse_officer'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Her iki rolün de erişebildiği işlemler
    Route::get('products', [ProductController::class, 'index'])->name('products.index');

    Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('orders/{order}', [OrderController::class, 'show'])
        ->whereNumber('order')
        ->name('orders.show');
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.updateStatus');

    // Yalnızca Süper Admin
    Route::middleware('role:Süper Admin')->group(function () {
        Route::resource('categories', CategoryController::class);
        Route::resource('campaigns', CampaignController::class)->except('show');
        Route::resource('coupons', CouponController::class)->except('show');

        Route::get('products/create', [ProductController::class, 'create'])->name('products.create');
        Route::post('products', [ProductController::class, 'store'])->name('products.store');
        Route::get('products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
        Route::put('products/{product}', [ProductController::class, 'update'])->name('products.update');
        Route::delete('products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
        Route::delete('product-images/{image}', [ProductController::class, 'destroyImage'])->name('product-images.destroy');

        Route::get('orders/create', [OrderController::class, 'create'])->name('orders.create');
        Route::post('orders', [OrderController::class, 'store'])->name('orders.store');

        Route::resource('customers', CustomerController::class);
        // Sipariş ekranından hızlı adres ekleme
        Route::post('addresses', [OrderController::class, 'storeAddress'])->name('addresses.store');

        Route::resource('users', UserController::class);
    });
});

require __DIR__.'/auth.php';
