<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Address;
use Illuminate\Http\Request;
use App\Services\OrderPlacer;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with('customer')
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->search, function ($query, $search) {
                $query->where('order_number', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->orderByRaw("CASE WHEN status = 'Bekliyor' THEN 0 ELSE 1 END")
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
            'filters' => $request->only('search', 'status'),
        ]);
    }

    // ✨ Sipariş Oluşturma Sayfası
    public function create()
    {
        // Müşterileri kayıtlı adresleriyle birlikte getiriyoruz
        $customers = Customer::with('addresses')->get();
        // Aktif ve satıştaki ürünleri çekiyoruz
        $products = Product::where('is_published', true)->get();

        return Inertia::render('Orders/Create', [
            'customers' => $customers,
            'products' => $products,
        ]);
    }

    public function store(Request $request, OrderPlacer $placer)
    {
        $validated = $request->validate([
            'customer_id'        => 'required|exists:customers,id',
            'address_id'         => [
                'required',
                // Adres seçilen müşteriye ait olmalı
                Rule::exists('addresses', 'id')->where('customer_id', $request->input('customer_id')),
            ],
            'items'              => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity'   => 'required|integer|min:1',
        ]);

        $address = Address::findOrFail($validated['address_id']);

        // Adres sipariş anındaki haliyle saklanır; müşteri adresini sonradan değiştirse de sipariş etkilenmez
        $snapshot = "{$address->title} ({$address->name_surname} - {$address->phone})\n"
            . "{$address->full_address}\n"
            . "{$address->district} / {$address->city}";

        if ($address->company_name) {
            $snapshot .= "\nFirma: {$address->company_name} - V.D: {$address->tax_office} / V.No: {$address->tax_number}";
        }

        $placer->place(Customer::findOrFail($validated['customer_id']), $validated['items'], [
            'shipping_address' => $snapshot,
            'source' => 'panel',
        ]);

        return redirect()->route('orders.index')->with('success', 'Sipariş başarıyla oluşturuldu.');
    }

    // ✨ YENİ: Sipariş Ekranından Hızlı Adres Kaydetme Fonksiyonu
    public function storeAddress(Request $request)
    {
        $validated = $request->validate([
            'customer_id'  => 'required|exists:customers,id',
            'title'        => 'required|string|max:255',
            'name_surname' => 'required|string|max:255',
            'phone'        => 'required|string|max:20',
            'city'         => 'required|string|max:100',
            'district'     => 'required|string|max:100',
            'full_address' => 'required|string',
        ]);

        Address::create($validated);

        return back()->with('success', 'Yeni adres başarıyla eklendi.');
    }

    public function show(Order $order)
    {
        $order->load('customer', 'items.product');

        return Inertia::render('Orders/Show', [
            'order' => $order,
        ]);
    }

    public function updateStatus(Request $request, Order $order, OrderPlacer $placer)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Order::STATUSES)],
        ]);

        $placer->changeStatus($order, $validated['status']);

        return back()->with('success', 'Sipariş durumu güncellendi.');
    }
}