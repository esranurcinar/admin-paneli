<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use Illuminate\Support\Collection;

/**
 * Tüm fiyat hesaplarının tek kaynağı.
 *
 * Ürünün satış fiyatı şu ikisinden düşük olanıdır (indirimler üst üste binmez):
 *   - ürüne girilen indirimli fiyat (sale_price)
 *   - ürünün kategorisinde (ya da üst kategorisinde) yürüyen kampanyanın yüzde indirimi
 *
 * Kupon, ürün fiyatlarından sonra sepet ara toplamına uygulanır.
 * Ücretsiz kargo eşiği kupon indirimi düşüldükten sonraki tutara bakar.
 */
class Pricing
{
    /** @var Collection<int, Campaign>|null category_id => en yüksek indirimli kampanya */
    private ?Collection $campaignsByCategory = null;

    /**
     * @return array{price: float, original: float, discount_percent: ?int, campaign: ?string}
     */
    public function priceFor(Product $product): array
    {
        $original = (float) $product->price;
        $candidates = [$original];

        if ($product->sale_price !== null && (float) $product->sale_price < $original) {
            $candidates[] = (float) $product->sale_price;
        }

        $campaign = $product->category_id ? $this->campaignFor($product->category_id) : null;
        if ($campaign) {
            $candidates[] = round($original * (100 - $campaign->discount_percent) / 100, 2);
        }

        $price = round(min($candidates), 2);
        $usesCampaign = $campaign && $price === round($original * (100 - $campaign->discount_percent) / 100, 2) && $price < $original;

        return [
            'price' => $price,
            'original' => $original,
            'discount_percent' => $price < $original ? (int) round(($original - $price) / $original * 100) : null,
            'campaign' => $usesCampaign ? $campaign->name : null,
        ];
    }

    /**
     * Sepet toplamları.
     *
     * @return array{subtotal: float, discount: float, shipping_fee: float, total: float, free_shipping_threshold: float, remaining_for_free_shipping: float}
     */
    public function totals(float $subtotal, ?Coupon $coupon = null, bool $withShipping = true): array
    {
        $subtotal = round($subtotal, 2);
        $discount = $coupon ? $coupon->discountFor($subtotal) : 0.0;
        $afterDiscount = round($subtotal - $discount, 2);
        $threshold = (float) config('shop.free_shipping_threshold');

        $shipping = (! $withShipping || $subtotal === 0.0 || $afterDiscount >= $threshold)
            ? 0.0
            : (float) config('shop.shipping_fee');

        return [
            'subtotal' => $subtotal,
            'discount' => $discount,
            'shipping_fee' => $shipping,
            'total' => round($afterDiscount + $shipping, 2),
            'free_shipping_threshold' => $threshold,
            'remaining_for_free_shipping' => $withShipping ? max(0, round($threshold - $afterDiscount, 2)) : 0.0,
        ];
    }

    /** Şu an yürüyen kampanyalar (vitrin duyurusu için). */
    public function runningCampaigns(): Collection
    {
        return Campaign::running()->with('category:id,name,slug')->orderByDesc('discount_percent')->get();
    }

    private function campaignFor(int $categoryId): ?Campaign
    {
        if ($this->campaignsByCategory === null) {
            $this->campaignsByCategory = collect();
            $childrenOf = Category::whereNotNull('parent_id')->get(['id', 'parent_id'])->groupBy('parent_id');

            foreach (Campaign::running()->get() as $campaign) {
                // Üst kategorideki kampanya alt kategorileri de kapsar
                $ids = collect([$campaign->category_id])
                    ->merge(($childrenOf[$campaign->category_id] ?? collect())->pluck('id'));

                foreach ($ids as $id) {
                    $current = $this->campaignsByCategory->get($id);
                    if (! $current || $campaign->discount_percent > $current->discount_percent) {
                        $this->campaignsByCategory->put($id, $campaign);
                    }
                }
            }
        }

        return $this->campaignsByCategory->get($categoryId);
    }
}
