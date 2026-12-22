<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Campaign extends Model
{
    protected $fillable = ['name', 'category_id', 'discount_percent', 'starts_at', 'ends_at', 'is_active'];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'is_active' => 'boolean',
        'discount_percent' => 'integer',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /** Şu an geçerli olan kampanyalar. */
    public function scopeRunning(Builder $query): Builder
    {
        return $query->where('is_active', true)
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>=', now());
    }

    public function isRunning(): bool
    {
        return $this->is_active && $this->starts_at->lte(now()) && $this->ends_at->gte(now());
    }

    /** Panelde gösterilecek durum: Yayında | Planlandı | Sona erdi | Kapalı */
    public function getStateAttribute(): string
    {
        return match (true) {
            ! $this->is_active => 'Kapalı',
            $this->starts_at->isFuture() => 'Planlandı',
            $this->ends_at->isPast() => 'Sona erdi',
            default => 'Yayında',
        };
    }

    protected $appends = ['state'];
}
