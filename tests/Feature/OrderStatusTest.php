<?php

use App\Models\Customer;
use App\Models\Order;
use App\Models\User;

beforeEach(function () {
    $customer = Customer::create(['name' => 'Test', 'email' => 'test@example.com']);
    $this->order = Order::create(['customer_id' => $customer->id, 'order_number' => 'ORD-1']);
});

test('yeni sipariş "Bekliyor" durumunda başlar', function () {
    expect($this->order->fresh()->status)->toBe('Bekliyor');
});

test('sipariş durumu geçerli değerlerden birine güncellenebilir', function (string $status) {
    $this->actingAs(User::factory()->superAdmin()->create())
        ->patch(route('orders.updateStatus', $this->order), ['status' => $status])
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    expect($this->order->fresh()->status)->toBe($status);
})->with(['Bekliyor', 'Onaylandı', 'Kargoya Verildi', 'Tamamlandı', 'İptal']);

test('tanımsız bir durum kabul edilmez', function (string $status) {
    $this->actingAs(User::factory()->warehouseOfficer()->create())
        ->patch(route('orders.updateStatus', $this->order), ['status' => $status])
        ->assertSessionHasErrors('status');

    expect($this->order->fresh()->status)->toBe('Bekliyor');
})->with(['Hazırlanıyor', 'İptal Edildi', '']);

test('misafir sipariş durumunu değiştiremez', function () {
    $this->patch(route('orders.updateStatus', $this->order), ['status' => 'İptal'])
        ->assertRedirect('/login');

    expect($this->order->fresh()->status)->toBe('Bekliyor');
});
