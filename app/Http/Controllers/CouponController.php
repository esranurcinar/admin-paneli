<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CouponController extends Controller
{
    public function index()
    {
        return Inertia::render('Coupons/Index', [
            'coupons' => Coupon::withCount('orders')->orderBy('code')->get()
                ->map(fn (Coupon $coupon) => [
                    ...$coupon->only('id', 'code', 'type', 'value', 'description', 'is_active', 'orders_count'),
                    'label' => $coupon->label,
                ]),
        ]);
    }

    public function create()
    {
        return Inertia::render('Coupons/Form', ['coupon' => null]);
    }

    public function store(Request $request)
    {
        Coupon::create($this->validated($request));

        return redirect()->route('coupons.index')->with('success', 'Kupon oluşturuldu.');
    }

    public function edit(Coupon $coupon)
    {
        return Inertia::render('Coupons/Form', [
            'coupon' => $coupon->only('id', 'code', 'type', 'value', 'description', 'is_active'),
        ]);
    }

    public function update(Request $request, Coupon $coupon)
    {
        $coupon->update($this->validated($request, $coupon));

        return redirect()->route('coupons.index')->with('success', 'Kupon güncellendi.');
    }

    public function destroy(Coupon $coupon)
    {
        if ($coupon->orders()->exists()) {
            return back()->with('error', 'Bu kupon siparişlerde kullanıldığı için silinemez. Bunun yerine pasif yapabilirsiniz.');
        }

        $coupon->delete();

        return redirect()->route('coupons.index')->with('success', 'Kupon silindi.');
    }

    private function validated(Request $request, ?Coupon $coupon = null): array
    {
        $request->merge(['code' => Coupon::normalize((string) $request->input('code'))]);

        return $request->validate([
            'code' => ['required', 'string', 'max:30', 'regex:/^[A-Z0-9ÇĞİÖŞÜ_-]+$/u', Rule::unique('coupons', 'code')->ignore($coupon)],
            'type' => ['required', Rule::in([Coupon::TYPE_PERCENT, Coupon::TYPE_FIXED])],
            'value' => [
                'required', 'numeric', 'min:0.01',
                Rule::when($request->input('type') === Coupon::TYPE_PERCENT, ['max:100']),
            ],
            'description' => ['nullable', 'string', 'max:255'],
            'is_active' => ['required', 'boolean'],
        ], [
            'code.regex' => 'Kod yalnızca harf, rakam, tire ve alt çizgi içerebilir.',
            'code.unique' => 'Bu kod zaten kullanılıyor.',
            'value.max' => 'Yüzde indirim en fazla %100 olabilir.',
        ]);
    }
}
