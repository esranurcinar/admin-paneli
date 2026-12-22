<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\Product;
use Illuminate\Contracts\Session\Session;
use Illuminate\Support\Collection;

/**
 * Oturumda tutulan misafir sepeti.
 *
 * Oturumda yalnızca ürün kimliği ve adet saklanır. Fiyat, isim ve stok her
 * okumada veritabanından gelir; böylece fiyat değişirse sepet de güncel kalır.
 */
class Cart
{
    private const KEY = 'cart.items';
    private const COUPON_KEY = 'cart.coupon';

    public function __construct(private Session $session, private Pricing $pricing) {}

    /** @return array<int, int> product_id => quantity */
    public function raw(): array
    {
        return $this->session->get(self::KEY, []);
    }

    public function add(Product $product, int $quantity): void
    {
        $items = $this->raw();
        $items[$product->id] = ($items[$product->id] ?? 0) + $quantity;
        $this->put($items);
    }

    public function update(Product $product, int $quantity): void
    {
        $items = $this->raw();

        if ($quantity <= 0) {
            unset($items[$product->id]);
        } else {
            $items[$product->id] = $quantity;
        }

        $this->put($items);
    }

    public function remove(Product $product): void
    {
        $this->update($product, 0);
    }

    public function clear(): void
    {
        $this->session->forget([self::KEY, self::COUPON_KEY]);
    }

    /** Kuponu sepete uygular. Kod geçersizse null döner. */
    public function applyCoupon(string $code): ?Coupon
    {
        $coupon = Coupon::findActive($code);

        if ($coupon) {
            $this->session->put(self::COUPON_KEY, $coupon->code);
        }

        return $coupon;
    }

    public function removeCoupon(): void
    {
        $this->session->forget(self::COUPON_KEY);
    }

    /** Sepetteki kupon. Kupon bu arada kapatıldıysa sepetten düşer. */
    public function coupon(): ?Coupon
    {
        $code = $this->session->get(self::COUPON_KEY);

        if (! $code) {
            return null;
        }

        $coupon = Coupon::findActive($code);
        if (! $coupon) {
            $this->removeCoupon();
        }

        return $coupon;
    }

    public function quantityOf(Product $product): int
    {
        return $this->raw()[$product->id] ?? 0;
    }

    public function count(): int
    {
        return array_sum($this->raw());
    }

    public function isEmpty(): bool
    {
        return $this->raw() === [];
    }

    /**
     * Sepet satırları. Satıştan kalkan ürünler sepetten çıkarılır.
     *
     * @return Collection<int, array{product: Product, quantity: int, pricing: array, unit_price: float, line_total: float, in_stock: bool}>
     */
    public function lines(): Collection
    {
        $items = $this->raw();

        if ($items === []) {
            return collect();
        }

        $products = Product::available()
            ->with(['images', 'category:id,name,slug'])
            ->whereIn('id', array_keys($items))
            ->get()
            ->keyBy('id');

        // Artık satılmayan ürünleri sessizce temizle
        $stillAvailable = array_intersect_key($items, $products->all());
        if (count($stillAvailable) !== count($items)) {
            $this->put($stillAvailable);
        }

        return collect($stillAvailable)->map(function (int $quantity, int $id) use ($products) {
            $pricing = $this->pricing->priceFor($products[$id]);

            return [
                'product' => $products[$id],
                'quantity' => $quantity,
                'pricing' => $pricing,
                'unit_price' => $pricing['price'],
                'line_total' => round($pricing['price'] * $quantity, 2),
                'in_stock' => $products[$id]->stock_quantity >= $quantity,
            ];
        })->values();
    }

    /**
     * Ara toplam, kupon indirimi, kargo ve genel toplam.
     */
    public function totals(?Collection $lines = null): array
    {
        $lines ??= $this->lines();
        $coupon = $lines->isEmpty() ? null : $this->coupon();

        return $this->pricing->totals($lines->sum('line_total'), $coupon) + [
            'coupon' => $coupon ? ['code' => $coupon->code, 'label' => $coupon->label] : null,
        ];
    }

    private function put(array $items): void
    {
        $this->session->put(self::KEY, $items);
    }
}
