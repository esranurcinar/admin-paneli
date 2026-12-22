<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'parent_id',
        'is_active',
        'critical_stock_level',
        'attributes',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'critical_stock_level' => 'integer',
        'attributes' => 'array',
    ];

    // Üst Kategori İlişkisi
    public function parent()
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    // Alt Kategoriler İlişkisi
    public function children()
    {
        return $this->hasMany(Category::class, 'parent_id');
    }

    // Kategorideki Ürünler İlişkisi
    public function products()
    {
        return $this->hasMany(Product::class);
    }
}