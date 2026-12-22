<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Services\Pricing;
use App\Support\ShopProduct;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function __invoke(Pricing $pricing)
    {
        $products = Product::available()
            ->with(['images', 'category:id,name'])
            ->orderByRaw('stock_quantity > 0 DESC')
            ->latest('id')
            ->limit(9)
            ->get();

        $categories = Category::where('is_active', true)
            ->whereNull('parent_id')
            ->whereHas('products', fn ($q) => $q->where('is_published', true))
            ->withCount(['products' => fn ($q) => $q->where('is_published', true)])
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Shop/Home', [
            'products' => $products->map(fn ($product) => ShopProduct::card($product, $pricing->priceFor($product))),
            'campaigns' => $pricing->runningCampaigns()->map(fn ($campaign) => [
                'name' => $campaign->name,
                'discount_percent' => $campaign->discount_percent,
                'ends_at' => $campaign->ends_at->locale('tr')->translatedFormat('j F'),
                'category' => $campaign->category->only('name', 'slug'),
            ]),
            'categories' => $categories,
        ]);
    }
}
