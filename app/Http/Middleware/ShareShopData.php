<?php

namespace App\Http\Middleware;

use App\Models\Category;
use App\Services\Cart;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Vitrin sayfalarının hepsinde gereken veriler: mağaza adı, menü kategorileri, sepet adedi.
 */
class ShareShopData
{
    public function __construct(private Cart $cart) {}

    public function handle(Request $request, Closure $next)
    {
        Inertia::share('shop', fn () => [
            'name' => config('shop.name'),
            'cartCount' => $this->cart->count(),
            'freeShippingThreshold' => (float) config('shop.free_shipping_threshold'),
            'categories' => Category::where('is_active', true)
                ->whereNull('parent_id')
                ->whereHas('products', fn ($q) => $q->where('is_published', true))
                ->orderBy('name')
                ->get(['id', 'name', 'slug']),
        ]);

        return $next($request);
    }
}
