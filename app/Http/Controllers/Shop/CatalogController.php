<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Services\Pricing;
use App\Support\ShopProduct;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CatalogController extends Controller
{
    private const SORTS = [
        'yeni' => ['id', 'desc'],
        'fiyat-artan' => ['price', 'asc'],
        'fiyat-azalan' => ['price', 'desc'],
    ];

    public function index(Request $request, Pricing $pricing, ?Category $category = null)
    {
        if ($category && ! $category->is_active) {
            abort(404);
        }

        $search = trim((string) $request->query('q', ''));
        $sort = array_key_exists($request->query('sirala'), self::SORTS) ? $request->query('sirala') : 'yeni';
        [$column, $direction] = self::SORTS[$sort];

        $products = Product::available()
            ->with(['images', 'category:id,name'])
            ->when($category, function ($query) use ($category) {
                // Üst kategoride alt kategorilerin ürünleri de listelenir
                $ids = Category::where('parent_id', $category->id)->where('is_active', true)->pluck('id')->push($category->id);
                $query->whereIn('category_id', $ids);
            })
            ->when($search !== '', fn ($query) => $query->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%")))
            ->orderByRaw('stock_quantity > 0 DESC')
            ->orderBy($column, $direction)
            ->paginate(12)
            ->withQueryString()
            ->through(fn ($product) => ShopProduct::card($product, $pricing->priceFor($product)));

        return Inertia::render('Shop/Catalog', [
            'products' => $products,
            'category' => $category?->only('id', 'name', 'slug'),
            'campaign' => $category
                ? $pricing->runningCampaigns()->firstWhere('category_id', $category->id)?->only('name', 'discount_percent')
                : null,
            'filters' => ['q' => $search, 'sirala' => $sort],
        ]);
    }
}
