<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Order extends Model
{
    use HasFactory;

    /** Sipariş durumları, iş akışındaki sırayla. */
    public const STATUSES = ['Bekliyor', 'Onaylandı', 'Kargoya Verildi', 'Tamamlandı', 'İptal'];

    public const STATUS_PENDING = 'Bekliyor';
    public const STATUS_CANCELLED = 'İptal';

    /** Ciroya sayılan durumlar. */
    public const REVENUE_STATUSES = ['Onaylandı', 'Kargoya Verildi', 'Tamamlandı'];

    protected $fillable = [
        'customer_id',
        'order_number',
        'total_amount',
        'shipping_fee',
        'discount_amount',
        'coupon_code',
        'status',
        'shipping_address',
        'payment_method',
        'source',
        'note',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
        'shipping_fee' => 'decimal:2',
        'discount_amount' => 'decimal:2',
    ];

    protected $appends = ['payment_method_label'];

    public static function generateNumber(): string
    {
        do {
            $number = 'ORD-' . now()->format('ymd') . '-' . Str::upper(Str::random(5));
        } while (static::where('order_number', $number)->exists());

        return $number;
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function getPaymentMethodLabelAttribute(): ?string
    {
        return config("shop.payment_methods.{$this->payment_method}");
    }
}
