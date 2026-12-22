<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\Cart;
use App\Support\ShopProduct;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CartController extends Controller
{
    public function __construct(private Cart $cart) {}

    public function index()
    {
        $lines = $this->cart->lines();

        return Inertia::render('Shop/Cart', [
            'lines' => $lines->map(fn ($line) => [
                'product' => ShopProduct::card($line['product'], $line['pricing']),
                'quantity' => $line['quantity'],
                'max_quantity' => min($line['product']->stock_quantity, (int) config('shop.max_quantity_per_item')),
                'line_total' => $line['line_total'],
                'in_stock' => $line['in_stock'],
            ]),
            'totals' => $this->cart->totals($lines),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer'],
            'quantity' => ['required', 'integer', 'min:1', 'max:' . config('shop.max_quantity_per_item')],
        ], [
            'quantity.max' => 'Bir üründen en fazla :max adet ekleyebilirsiniz.',
            'quantity.min' => 'Adet en az 1 olmalı.',
        ]);

        $product = Product::available()->findOr($validated['product_id'], fn () => throw ValidationException::withMessages([
            'product_id' => 'Bu ürün artık satışta değil.',
        ]));

        $this->ensureQuantityAllowed($product, $this->cart->quantityOf($product) + $validated['quantity']);

        $this->cart->add($product, $validated['quantity']);

        return back()->with('success', "{$product->name} sepete eklendi.");
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:0', 'max:' . config('shop.max_quantity_per_item')],
        ]);

        if ($validated['quantity'] > 0) {
            $this->ensureQuantityAllowed($product, $validated['quantity']);
        }

        $this->cart->update($product, $validated['quantity']);

        return back();
    }

    public function destroy(Product $product)
    {
        $this->cart->remove($product);

        return back()->with('success', "{$product->name} sepetten çıkarıldı.");
    }

    public function applyCoupon(Request $request)
    {
        $data = $request->validate(['code' => ['required', 'string', 'max:50']], ['code.required' => 'Kupon kodunu yaz.']);

        if ($this->cart->isEmpty()) {
            throw ValidationException::withMessages(['code' => 'Kupon kullanmak için önce sepete ürün ekle.']);
        }

        $coupon = $this->cart->applyCoupon($data['code']);

        if (! $coupon) {
            throw ValidationException::withMessages(['code' => 'Bu kupon kodu geçerli değil.']);
        }

        return back()->with('success', "{$coupon->code} kuponu uygulandı: {$coupon->label}.");
    }

    public function removeCoupon()
    {
        $this->cart->removeCoupon();

        return back()->with('success', 'Kupon kaldırıldı.');
    }

    private function ensureQuantityAllowed(Product $product, int $quantity): void
    {
        $limit = (int) config('shop.max_quantity_per_item');

        if ($product->stock_quantity <= 0) {
            throw ValidationException::withMessages(['quantity' => "{$product->name} tükendi."]);
        }
        if ($quantity > $product->stock_quantity) {
            throw ValidationException::withMessages([
                'quantity' => "{$product->name} için stokta {$product->stock_quantity} adet var.",
            ]);
        }
        if ($quantity > $limit) {
            throw ValidationException::withMessages([
                'quantity' => "Bir üründen en fazla {$limit} adet alabilirsiniz.",
            ]);
        }
    }
}
