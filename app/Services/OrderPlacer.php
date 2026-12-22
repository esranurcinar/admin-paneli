<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Sipariş oluşturmanın tek giriş noktası. Panelden ve vitrinden gelen siparişler
 * aynı kurallarla işlenir:
 *
 *  - Fiyat her zaman veritabanından ve Pricing servisinden gelir (indirim, kampanya),
 *    istemciden gelen fiyata güvenilmez.
 *  - Ürün satırları kilitlenir (lockForUpdate), stok yetmiyorsa hiçbir şey kaydedilmez.
 *  - Stok, sipariş oluşturulurken düşülür; iptal edilen siparişte geri eklenir.
 */
class OrderPlacer
{
    public function __construct(private Pricing $pricing) {}

    /**
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     * @param  array{shipping_address?: string, payment_method?: ?string, source?: string, note?: ?string, coupon?: ?Coupon, with_shipping?: bool, require_published?: bool}  $options
     *
     * @throws ValidationException Stok yetersizse ya da ürün satışta değilse
     */
    public function place(Customer $customer, array $items, array $options = []): Order
    {
        $items = $this->mergeDuplicates($items);

        return DB::transaction(function () use ($customer, $items, $options) {
            $products = Product::whereIn('id', array_keys($items))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $errors = [];
            foreach ($items as $productId => $quantity) {
                $product = $products->get($productId);

                if (! $product || (($options['require_published'] ?? false) && ! $product->is_published)) {
                    $errors[] = 'Sepetinizdeki bir ürün artık satışta değil.';
                } elseif ($product->stock_quantity < $quantity) {
                    $errors[] = $product->stock_quantity === 0
                        ? "{$product->name} tükendi."
                        : "{$product->name} için stokta yalnızca {$product->stock_quantity} adet var.";
                }
            }

            if ($errors) {
                throw ValidationException::withMessages(['items' => $errors]);
            }

            $unitPrices = [];
            $subtotal = 0;
            foreach ($items as $productId => $quantity) {
                $unitPrices[$productId] = $this->pricing->priceFor($products[$productId])['price'];
                $subtotal += $unitPrices[$productId] * $quantity;
            }

            $coupon = $options['coupon'] ?? null;
            $totals = $this->pricing->totals($subtotal, $coupon, $options['with_shipping'] ?? false);

            $order = Order::create([
                'customer_id' => $customer->id,
                'order_number' => Order::generateNumber(),
                'status' => Order::STATUS_PENDING,
                'shipping_address' => $options['shipping_address'] ?? null,
                'payment_method' => $options['payment_method'] ?? null,
                'source' => $options['source'] ?? 'panel',
                'note' => $options['note'] ?? null,
                'shipping_fee' => $totals['shipping_fee'],
                'discount_amount' => $totals['discount'],
                'coupon_code' => $coupon?->code,
                'total_amount' => $totals['total'],
            ]);

            foreach ($items as $productId => $quantity) {
                $product = $products[$productId];

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrices[$productId],
                ]);

                $product->decrement('stock_quantity', $quantity);
            }

            return $order;
        });
    }

    /**
     * Sipariş durumunu değiştirir. İptal edilen siparişin ürünleri stoğa geri döner
     * ve iptal edilen sipariş yeniden açılamaz.
     *
     * @throws ValidationException
     */
    public function changeStatus(Order $order, string $status): void
    {
        if ($order->status === $status) {
            return;
        }

        if ($order->status === Order::STATUS_CANCELLED) {
            throw ValidationException::withMessages([
                'status' => 'İptal edilen sipariş yeniden açılamaz. Gerekirse yeni sipariş oluşturun.',
            ]);
        }

        DB::transaction(function () use ($order, $status) {
            if ($status === Order::STATUS_CANCELLED) {
                foreach ($order->items as $item) {
                    Product::whereKey($item->product_id)->increment('stock_quantity', $item->quantity);
                }
            }

            $order->update(['status' => $status]);
        });
    }

    /**
     * Aynı ürün birden fazla satırda gelirse adetleri birleştirir.
     *
     * @return array<int, int> product_id => quantity
     */
    private function mergeDuplicates(array $items): array
    {
        $merged = [];
        foreach ($items as $item) {
            $id = (int) $item['product_id'];
            $merged[$id] = ($merged[$id] ?? 0) + (int) $item['quantity'];
        }

        return $merged;
    }
}
