<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'sku',
        'price',
        'sale_price',
        'description',
        'stock_quantity',
        'is_published',
        'attributes', // JSON: {"Ekran Boyutu": "55\"", "Çözünürlük": "4K", ...}
    ];

    protected $casts = [
        'attributes' => 'array',
        'is_published' => 'boolean',
    ];

    protected static function booted(): void
    {
        // Vitrinde kullanılan okunabilir adres: "kablosuz-kulaklik-anc-12"
        static::created(function (Product $product) {
            if (! $product->slug) {
                $product->slug = (Str::slug($product->name) ?: 'urun') . '-' . $product->id;
                $product->saveQuietly();
            }
        });
    }

    /**
     * Vitrinde gösterilebilecek ürünler: yayında olan ve kategorisi (varsa) aktif olanlar.
     */
    public function scopeAvailable(Builder $query): Builder
    {
        return $query->where('products.is_published', true)
            ->where(fn (Builder $q) => $q
                ->whereNull('products.category_id')
                ->orWhereHas('category', fn (Builder $c) => $c->where('is_active', true)));
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    /**
     * Kategorinin kritik stok seviyesine göre stok kontrol
     * 
     * @return bool
     */
    public function isLowStock(): bool
    {
        if ($this->category) {
            return $this->stock_quantity < $this->category->critical_stock_level;
        }
        return $this->stock_quantity < 10; // Fallback
    }

    /**
     * Kategorinin özniteliklerini al
     * 
     * @return array
     */
    public function getCategoryAttributes(): array
    {
        return $this->category?->attributes ?? [];
    }
}