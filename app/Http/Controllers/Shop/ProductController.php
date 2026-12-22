<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\Cart;
use App\Services\Pricing;
use App\Support\ShopProduct;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function show(string $slug, Cart $cart, Pricing $pricing)
    {
        $product = Product::available()
            ->with(['images', 'category'])
            ->where('slug', $slug)
            ->firstOrFail();

        $related = Product::available()
            ->with(['images', 'category:id,name'])
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)
            ->where('stock_quantity', '>', 0)
            ->inRandomOrder()
            ->limit(4)
            ->get();

        return Inertia::render('Shop/Product', [
            'product' => ShopProduct::detail($product, $pricing->priceFor($product)),
            'inCart' => $cart->quantityOf($product),
            'related' => $related->map(fn ($item) => ShopProduct::card($item, $pricing->priceFor($item))),
        ]);
    }
}
