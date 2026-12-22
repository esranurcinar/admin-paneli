<?php

use App\Models\Product;

beforeEach(function () {
    $this->product = Product::create([
        'name' => 'Kulaklık', 'sku' => 'K-1', 'price' => 250, 'stock_quantity' => 4, 'is_published' => true,
    ]);
});

test('misafir ürünü sepete ekleyebilir', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 2])
        ->assertRedirect()
        ->assertSessionHas('success', 'Kulaklık sepete eklendi.')
        ->assertSessionHas('cart.items', [$this->product->id => 2]);

    $this->get(route('shop.cart'))
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Cart')
            ->where('shop.cartCount', 2)
            ->where('lines.0.quantity', 2)
            ->where('lines.0.line_total', 500)
            ->where('totals.subtotal', 500)
        );
});

test('aynı ürün tekrar eklenince adet birikir', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 1]);
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 2]);

    expect(session('cart.items'))->toBe([$this->product->id => 3]);
});

test('stoktan fazla ürün sepete eklenemez', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 3]);

    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 2])
        ->assertSessionHasErrors(['quantity' => 'Kulaklık için stokta 4 adet var.']);

    expect(session('cart.items'))->toBe([$this->product->id => 3]);
});

test('tükenen ya da yayında olmayan ürün sepete eklenemez', function () {
    $this->product->update(['stock_quantity' => 0]);
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 1])
        ->assertSessionHasErrors('quantity');

    $draft = Product::create(['name' => 'Taslak', 'sku' => 'T-1', 'price' => 10, 'stock_quantity' => 5, 'is_published' => false]);
    $this->post(route('shop.cart.store'), ['product_id' => $draft->id, 'quantity' => 1])
        ->assertSessionHasErrors('product_id');

    expect(session('cart.items', []))->toBe([]);
});

test('sepetteki adet güncellenebilir, 0 yapılınca ürün çıkar', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 1]);

    $this->patch(route('shop.cart.update', $this->product), ['quantity' => 3]);
    expect(session('cart.items'))->toBe([$this->product->id => 3]);

    $this->patch(route('shop.cart.update', $this->product), ['quantity' => 0]);
    expect(session('cart.items'))->toBe([]);
});

test('ürün sepetten kaldırılabilir', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 1]);

    $this->delete(route('shop.cart.destroy', $this->product))->assertSessionHas('success');

    expect(session('cart.items'))->toBe([]);
});

test('satıştan kalkan ürün sepetten otomatik çıkar', function () {
    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 1]);
    $this->product->update(['is_published' => false]);

    $this->get(route('shop.cart'))->assertInertia(fn ($page) => $page->has('lines', 0));
    expect(session('cart.items'))->toBe([]);
});

test('kargo eşiğin altında ücretli, üstünde ücretsizdir', function () {
    config(['shop.free_shipping_threshold' => 1000, 'shop.shipping_fee' => 49.90]);

    $this->post(route('shop.cart.store'), ['product_id' => $this->product->id, 'quantity' => 2]); // 500 ₺
    $this->get(route('shop.cart'))->assertInertia(fn ($page) => $page
        ->where('totals.shipping_fee', 49.9)
        ->where('totals.total', 549.9)
        ->where('totals.remaining_for_free_shipping', 500)
    );

    $this->product->update(['price' => 600]); // 1200 ₺
    $this->get(route('shop.cart'))->assertInertia(fn ($page) => $page
        ->where('totals.shipping_fee', 0)
        ->where('totals.total', 1200)
    );
});
