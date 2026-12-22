<?php

use App\Models\Category;
use App\Models\Product;

function shopProduct(array $overrides = []): Product
{
    static $n = 0;
    $n++;

    return Product::create(array_merge([
        'name' => "Ürün {$n}",
        'sku' => "SKU-{$n}",
        'price' => 100,
        'stock_quantity' => 10,
        'is_published' => true,
    ], $overrides));
}

test('ana sayfa misafire açıktır ve yalnızca yayındaki ürünleri gösterir', function () {
    shopProduct(['name' => 'Yayında']);
    shopProduct(['name' => 'Taslak', 'is_published' => false]);
    $passive = Category::create(['name' => 'Pasif', 'slug' => 'pasif', 'is_active' => false]);
    shopProduct(['name' => 'Pasif kategoride', 'category_id' => $passive->id]);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Home')
            ->has('products', 1)
            ->where('products.0.name', 'Yayında')
        );
});

test('ürünlere okunabilir adres (slug) otomatik verilir', function () {
    $product = shopProduct(['name' => 'Kablosuz Kulaklık']);

    expect($product->fresh()->slug)->toBe("kablosuz-kulaklik-{$product->id}");
});

test('ürün detay sayfası slug ile açılır, stok sayısı müşteriye gösterilmez', function () {
    $product = shopProduct(['name' => 'Termos', 'stock_quantity' => 3]);

    $this->get(route('shop.product', $product->fresh()->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Product')
            ->where('product.name', 'Termos')
            ->where('product.stock', ['state' => 'low', 'remaining' => 3])
            ->missing('product.stock_quantity')
        );
});

test('yayında olmayan ürünün sayfası 404 döner', function () {
    $product = shopProduct(['is_published' => false]);

    $this->get(route('shop.product', $product->fresh()->slug))->assertNotFound();
});

test('kategori sayfası alt kategorilerin ürünlerini de listeler', function () {
    $parent = Category::create(['name' => 'Giyim', 'slug' => 'giyim']);
    $child = Category::create(['name' => 'Tişört', 'slug' => 'tisort', 'parent_id' => $parent->id]);
    $other = Category::create(['name' => 'Spor', 'slug' => 'spor']);

    shopProduct(['name' => 'Ceket', 'category_id' => $parent->id]);
    shopProduct(['name' => 'Basic Tişört', 'category_id' => $child->id]);
    shopProduct(['name' => 'Mat', 'category_id' => $other->id]);

    $this->get(route('shop.category', 'giyim'))
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Catalog')
            ->where('category.name', 'Giyim')
            ->has('products.data', 2)
        );
});

test('pasif kategori sayfası 404 döner', function () {
    Category::create(['name' => 'Gizli', 'slug' => 'gizli', 'is_active' => false]);

    $this->get(route('shop.category', 'gizli'))->assertNotFound();
});

test('ürün araması isim ve ürün koduyla çalışır', function () {
    shopProduct(['name' => 'Yoga Matı', 'sku' => 'SPR-1']);
    shopProduct(['name' => 'Kupa', 'sku' => 'EV-9']);

    $this->get(route('shop.catalog', ['q' => 'yoga']))
        ->assertInertia(fn ($page) => $page->has('products.data', 1)->where('products.data.0.name', 'Yoga Matı'));

    $this->get(route('shop.catalog', ['q' => 'EV-9']))
        ->assertInertia(fn ($page) => $page->has('products.data', 1)->where('products.data.0.name', 'Kupa'));
});

test('fiyata göre sıralama yapılır, tükenen ürünler sona düşer', function () {
    shopProduct(['name' => 'Orta', 'price' => 200]);
    shopProduct(['name' => 'Ucuz ama tükendi', 'price' => 50, 'stock_quantity' => 0]);
    shopProduct(['name' => 'Ucuz', 'price' => 100]);

    $this->get(route('shop.catalog', ['sirala' => 'fiyat-artan']))
        ->assertInertia(fn ($page) => $page
            ->where('products.data.0.name', 'Ucuz')
            ->where('products.data.1.name', 'Orta')
            ->where('products.data.2.name', 'Ucuz ama tükendi')
            ->where('products.data.2.stock.state', 'out')
        );
});

test('geçersiz sıralama değeri varsayılana döner', function () {
    $this->get(route('shop.catalog', ['sirala' => 'DROP TABLE']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('filters.sirala', 'yeni'));
});
