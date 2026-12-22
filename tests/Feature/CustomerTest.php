<?php

use App\Models\Customer;
use App\Models\Order;
use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->superAdmin()->create());
});

function validCustomer(array $overrides = []): array
{
    return array_merge([
        'name' => 'Ahmet Yılmaz',
        'email' => 'ahmet@example.com',
        'phone' => '05551112233',
        'address' => 'Kadıköy, İstanbul',
        'status' => 'active',
    ], $overrides);
}

test('Süper Admin yeni müşteri ekleyebilir', function () {
    $this->post(route('customers.store'), validCustomer())
        ->assertRedirect(route('customers.index'))
        ->assertSessionHas('success', 'Müşteri oluşturuldu.');

    $this->assertDatabaseHas('customers', [
        'name' => 'Ahmet Yılmaz',
        'email' => 'ahmet@example.com',
        'status' => 'active',
    ]);
});

test('telefon ve adres olmadan da müşteri eklenebilir', function () {
    $this->post(route('customers.store'), validCustomer(['phone' => null, 'address' => null]))
        ->assertSessionHasNoErrors();

    expect(Customer::count())->toBe(1);
});

test('müşteri eklerken alanlar doğrulanır', function (array $data, string $field) {
    $this->post(route('customers.store'), validCustomer($data))
        ->assertSessionHasErrors($field);

    expect(Customer::count())->toBe(0);
})->with([
    'isim boş' => [['name' => ''], 'name'],
    'e-posta boş' => [['email' => ''], 'email'],
    'e-posta geçersiz' => [['email' => 'gecersiz-adres'], 'email'],
    'durum geçersiz' => [['status' => 'silindi'], 'status'],
    'telefon çok uzun' => [['phone' => str_repeat('5', 31)], 'phone'],
]);

test('aynı e-posta ile ikinci müşteri eklenemez', function () {
    Customer::create(validCustomer());

    $this->post(route('customers.store'), validCustomer(['name' => 'Başka Biri']))
        ->assertSessionHasErrors('email');

    expect(Customer::count())->toBe(1);
});

test('müşteri kendi e-postasını koruyarak güncellenebilir', function () {
    $customer = Customer::create(validCustomer());

    $this->put(route('customers.update', $customer), validCustomer(['status' => 'passive']))
        ->assertSessionHasNoErrors();

    expect($customer->fresh()->status)->toBe('passive');
});

test('müşteri listesinde arama yapılabilir', function () {
    Customer::create(validCustomer());
    Customer::create(validCustomer(['name' => 'Zeynep Kaya', 'email' => 'zeynep@example.com']));

    $this->get(route('customers.index', ['search' => 'Zeynep']))
        ->assertInertia(fn ($page) => $page
            ->component('Customers/Index')
            ->has('customers.data', 1)
            ->where('customers.data.0.name', 'Zeynep Kaya')
        );
});

test('siparişi olan müşteri silinemez, siparişi olmayan silinebilir', function () {
    $withOrder = Customer::create(validCustomer());
    Order::create(['customer_id' => $withOrder->id, 'order_number' => 'ORD-1']);
    $withoutOrder = Customer::create(validCustomer(['email' => 'bos@example.com']));

    $this->delete(route('customers.destroy', $withOrder))->assertSessionHas('error');
    $this->delete(route('customers.destroy', $withoutOrder))->assertSessionHas('success');

    expect(Customer::pluck('id')->all())->toBe([$withOrder->id]);
});
