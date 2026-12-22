<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Customer;
use App\Models\Order;
use App\Services\Cart;
use App\Services\OrderPlacer;
use App\Support\ShopProduct;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CheckoutController extends Controller
{
    public function __construct(private Cart $cart) {}

    public function show()
    {
        if ($this->cart->isEmpty()) {
            return redirect()->route('shop.cart');
        }

        $lines = $this->cart->lines();

        return Inertia::render('Shop/Checkout', [
            'lines' => $lines->map(fn ($line) => [
                'product' => ShopProduct::card($line['product'], $line['pricing']),
                'quantity' => $line['quantity'],
                'line_total' => $line['line_total'],
                'in_stock' => $line['in_stock'],
            ]),
            'totals' => $this->cart->totals($lines),
            'paymentMethods' => collect(config('shop.payment_methods'))
                ->map(fn ($label, $value) => ['value' => $value, 'label' => $label])
                ->values(),
        ]);
    }

    public function store(Request $request, OrderPlacer $placer)
    {
        if ($this->cart->isEmpty()) {
            return redirect()->route('shop.cart');
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^[0-9 +()-]{10,20}$/'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['required', 'string', 'max:100'],
            'full_address' => ['required', 'string', 'max:500'],
            'payment_method' => ['required', Rule::in(array_keys(config('shop.payment_methods')))],
            'note' => ['nullable', 'string', 'max:500'],
        ], [
            'required' => 'Bu alan zorunlu.',
            'email' => 'Geçerli bir e-posta adresi girin.',
            'phone.regex' => 'Geçerli bir telefon numarası girin (örn. 0555 111 22 33).',
            'max' => 'En fazla :max karakter girebilirsiniz.',
            'payment_method.in' => 'Bir ödeme yöntemi seçin.',
        ]);

        $lines = $this->cart->lines();

        $order = DB::transaction(function () use ($data, $lines, $placer) {
            // Aynı e-postayla daha önce alışveriş yapan misafir aynı müşteri kaydına bağlanır
            $customer = Customer::firstOrCreate(
                ['email' => mb_strtolower($data['email'])],
                ['name' => $data['name'], 'phone' => $data['phone'], 'status' => 'active'],
            );

            Address::firstOrCreate([
                'customer_id' => $customer->id,
                'name_surname' => $data['name'],
                'phone' => $data['phone'],
                'city' => $data['city'],
                'district' => $data['district'],
                'full_address' => $data['full_address'],
            ], ['title' => 'Teslimat adresi', 'is_default' => ! $customer->addresses()->exists()]);

            return $placer->place(
                $customer,
                $lines->map(fn ($line) => ['product_id' => $line['product']->id, 'quantity' => $line['quantity']])->all(),
                [
                    'shipping_address' => "{$data['name']} - {$data['phone']}\n{$data['full_address']}\n{$data['district']} / {$data['city']}",
                    'payment_method' => $data['payment_method'],
                    'note' => $data['note'] ?? null,
                    'source' => 'web',
                    'coupon' => $this->cart->coupon(),
                    'with_shipping' => true,
                    'require_published' => true,
                ],
            );
        });

        $this->cart->clear();

        // Onay sayfasını yalnızca siparişi veren tarayıcı görebilir
        $request->session()->push('placed_orders', $order->order_number);

        return redirect()->route('shop.order.complete', $order->order_number);
    }

    public function complete(Request $request, string $orderNumber)
    {
        abort_unless(in_array($orderNumber, $request->session()->get('placed_orders', []), true), 404);

        $order = Order::with('items.product.images')->where('order_number', $orderNumber)->firstOrFail();

        return Inertia::render('Shop/OrderComplete', [
            'order' => [
                'number' => $order->order_number,
                'status' => $order->status,
                'total' => (float) $order->total_amount,
                'shipping_fee' => (float) $order->shipping_fee,
                'discount' => (float) $order->discount_amount,
                'coupon_code' => $order->coupon_code,
                'payment_method' => $order->payment_method,
                'payment_method_label' => $order->payment_method_label,
                'shipping_address' => $order->shipping_address,
                'items' => $order->items->map(fn ($item) => [
                    'name' => $item->product?->name ?? 'Silinmiş ürün',
                    'quantity' => $item->quantity,
                    'line_total' => round($item->unit_price * $item->quantity, 2),
                ]),
            ],
            'bank' => $order->payment_method === 'havale' ? config('shop.bank') : null,
        ]);
    }
}
