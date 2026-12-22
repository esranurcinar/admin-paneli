<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'email', 'phone', 'address', 'status'];

    // Müşterinin Siparişleri
    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    // Müşterinin Tüm Kayıtlı Adresleri (Yeni Eklenen)
    public function addresses()
    {
        return $this->hasMany(Address::class);
    }

    // Müşterinin Varsayılan Adresi (Yeni Eklenen)
    public function defaultAddress()
    {
        return $this->hasOne(Address::class)->where('is_default', true);
    }
}