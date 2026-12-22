<?php

namespace App\Support;

use App\Models\Product;

/**
 * Ürünü vitrine gönderilecek sade bir diziye çevirir.
 * Stok sayısı müşteriye gösterilmez; yalnızca durum bilgisi gider.
 */
class ShopProduct
{
    /** Bu adet ve altındaki stokta "Son X ürün" uyarısı gösterilir. */
    private const LOW_STOCK = 5;

    /**
     * @param  array{price: float, original: float, discount_percent: ?int, campaign: ?string}  $pricing  Pricing::priceFor() sonucu
     */
    public static function card(Product $product, array $pricing): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'price' => $pricing['price'],
            'original_price' => $pricing['price'] < $pricing['original'] ? $pricing['original'] : null,
            'discount_percent' => $pricing['discount_percent'],
            'campaign' => $pricing['campaign'],
            'image' => $product->images->first() ? '/storage/' . $product->images->first()->path : null,
            'category' => $product->category?->name,
            'category_id' => $product->category_id,
            'stock' => self::stockStatus($product),
        ];
    }

    public static function detail(Product $product, array $pricing): array
    {
        return self::card($product, $pricing) + [
            'sku' => $product->sku,
            'description' => $product->description,
            'attributes' => collect($product->attributes ?? [])
                ->filter(fn ($value) => filled($value))
                ->map(fn ($value, $label) => ['label' => $label, 'value' => (string) $value])
                ->values(),
            'images' => $product->images->map(fn ($image) => '/storage/' . $image->path)->values(),
            'category_slug' => $product->category?->slug,
            'max_quantity' => min($product->stock_quantity, (int) config('shop.max_quantity_per_item')),
        ];
    }

    /** @return array{state: string, remaining: ?int} */
    public static function stockStatus(Product $product): array
    {
        return match (true) {
            $product->stock_quantity <= 0 => ['state' => 'out', 'remaining' => null],
            $product->stock_quantity <= self::LOW_STOCK => ['state' => 'low', 'remaining' => $product->stock_quantity],
            default => ['state' => 'in', 'remaining' => null],
        };
    }
}
