<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    public const TYPE_PERCENT = 'percent';
    public const TYPE_FIXED = 'fixed';

    protected $fillable = ['code', 'type', 'value', 'description', 'is_active'];

    protected $casts = [
        'value' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    /** Kodlar büyük harfe çevrilip boşluklardan arındırılır: " hosgeldin10 " -> "HOSGELDIN10" */
    public static function normalize(string $code): string
    {
        return mb_strtoupper(preg_replace('/\s+/', '', $code), 'UTF-8');
    }

    protected function setCodeAttribute(string $value): void
    {
        $this->attributes['code'] = static::normalize($value);
    }

    public static function findActive(string $code): ?self
    {
        return static::where('code', static::normalize($code))->where('is_active', true)->first();
    }

    /** Verilen ara toplama uygulanacak indirim. Ara toplamı asla geçmez. */
    public function discountFor(float $subtotal): float
    {
        $discount = $this->type === self::TYPE_PERCENT
            ? $subtotal * ((float) $this->value / 100)
            : (float) $this->value;

        return round(min($discount, $subtotal), 2);
    }

    /** "%10 indirim" ya da "₺150 indirim" */
    public function getLabelAttribute(): string
    {
        return $this->type === self::TYPE_PERCENT
            ? '%' . rtrim(rtrim(number_format((float) $this->value, 2, ',', '.'), '0'), ',') . ' indirim'
            : '₺' . number_format((float) $this->value, 2, ',', '.') . ' indirim';
    }

    public function orders()
    {
        return $this->hasMany(Order::class, 'coupon_code', 'code');
    }
}
