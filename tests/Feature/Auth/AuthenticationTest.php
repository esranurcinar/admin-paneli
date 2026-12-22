<?php

use App\Models\User;

test('giriş ekranı açılır', function () {
    $this->get('/login')->assertOk();
});

test('panel misafiri giriş ekranına yönlendirir', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

test('Süper Admin doğru bilgilerle giriş yapıp dashboard\'a yönlendirilir', function () {
    $user = User::factory()->superAdmin()->create();

    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('Depo Görevlisi giriş yapabilir', function () {
    $user = User::factory()->warehouseOfficer()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
});

test('yanlış şifreyle giriş yapılamaz', function () {
    $user = User::factory()->superAdmin()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('rolü atanmamış hesap giriş yapamaz', function () {
    $user = User::factory()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ])->assertSessionHasErrors([
        'email' => 'Hesabınıza henüz bir rol atanmamış. Lütfen yöneticinizle iletişime geçin.',
    ]);

    $this->assertGuest();
});

test('art arda 5 hatalı denemeden sonra giriş geçici olarak engellenir', function () {
    $user = User::factory()->superAdmin()->create();

    foreach (range(1, 5) as $attempt) {
        $this->post('/login', ['email' => $user->email, 'password' => 'yanlis']);
    }

    // Doğru şifre bile artık kabul edilmez
    $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('herkese açık kayıt kapalıdır', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Yabancı',
        'email' => 'yabanci@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertNotFound();

    $this->assertDatabaseMissing('users', ['email' => 'yabanci@example.com']);
});

test('kullanıcı çıkış yapabilir', function () {
    $user = User::factory()->superAdmin()->create();

    $this->actingAs($user)->post('/logout')->assertRedirect('/');

    $this->assertGuest();
});
