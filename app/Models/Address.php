<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Address extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_id', // Customer yapısına uygun güncellendi
        'title',
        'type',
        'name_surname',
        'phone',
        'city',
        'district',
        'full_address',
        'zip_code',
        'company_name',
        'tax_office',
        'tax_number',
        'is_default',
    ];

    protected $casts = [
        'is_default' => 'boolean',
    ];

    // Adresin ait olduğu Müşteri ilişkisi
    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}