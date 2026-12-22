<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->superAdmin()->create());
});

function validCategory(array $overrides = []): array
{
    return array_merge([
        'name' => 'Ev & Yaşam',
        'parent_id' => null,
        'is_active' => true,
        'critical_stock_level' => 5,
        'attributes' => ['Renk', 'Malzeme'],
    ], $overrides);
}

test('Süper Admin yeni kategori ekleyebilir', function () {
    $this->post(route('categories.store'), validCategory())
        ->assertRedirect(route('categories.index'))
        ->assertSessionHas('success', 'Kategori oluşturuldu.');

    $category = Category::sole();

    expect($category->name)->toBe('Ev & Yaşam')
        ->and($category->slug)->toBe('ev-yasam')
        ->and($category->critical_stock_level)->toBe(5)
        ->and($category->attributes)->toBe(['Renk', 'Malzeme']);
});

test('aynı isimli kategoriler benzersiz slug alır', function () {
    $this->post(route('categories.store'), validCategory(['name' => 'Elektronik']));
    $this->post(route('categories.store'), validCategory(['name' => 'Elektronik']));

    expect(Category::pluck('slug')->all())->toBe(['elektronik', 'elektronik-2']);
});

test('alt kategori bir üst kategoriye bağlanabilir', function () {
    $parent = Category::create(['name' => 'Giyim', 'slug' => 'giyim']);

    $this->post(route('categories.store'), validCategory(['name' => 'Tişört', 'parent_id' => $parent->id]))
        ->assertSessionHasNoErrors();

    expect(Category::where('name', 'Tişört')->sole()->parent_id)->toBe($parent->id);
});

test('kategori eklerken zorunlu alanlar ve kurallar doğrulanır', function (array $data, string $field) {
    $this->post(route('categories.store'), validCategory($data))
        ->assertSessionHasErrors($field);

    expect(Category::count())->toBe(0);
})->with([
    'isim boş' => [['name' => ''], 'name'],
    'isim çok uzun' => [['name' => str_repeat('a', 256)], 'name'],
    'kritik stok negatif' => [['critical_stock_level' => -1], 'critical_stock_level'],
    'kritik stok sayı değil' => [['critical_stock_level' => 'on'], 'critical_stock_level'],
    'üst kategori yok' => [['parent_id' => 999], 'parent_id'],
]);

test('kategori kendisinin üst kategorisi olamaz', function () {
    $category = Category::create(['name' => 'Spor', 'slug' => 'spor']);

    $this->put(route('categories.update', $category), validCategory(['name' => 'Spor', 'parent_id' => $category->id]))
        ->assertSessionHasErrors('parent_id');
});

test('ürünü olan kategori silinemez', function () {
    $category = Category::create(['name' => 'Spor', 'slug' => 'spor']);
    Product::create(['name' => 'Termos', 'sku' => 'PRD-1', 'price' => 10, 'category_id' => $category->id]);

    $this->delete(route('categories.destroy', $category))
        ->assertSessionHas('error');

    expect(Category::whereKey($category->id)->exists())->toBeTrue();
});
