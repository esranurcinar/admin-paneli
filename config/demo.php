<?php

/*
| Canlı demo ayarları.
|
| DEMO_MODE=true iken:
|  - Kullanıcı yönetimi, profil/şifre değişikliği ve dosya yükleme kapalıdır
|    (herkesin kullandığı demo hesapları kilitlenmesin, sunucuya dosya yüklenmesin diye).
|  - Giriş ekranında demo hesapları gösterilir.
|  - Panelde verilerin sıfırlandığını anlatan bir şerit görünür.
*/

return [
    'enabled' => (bool) env('DEMO_MODE', false),

    'accounts' => [
        ['role' => 'Süper Admin', 'email' => env('SEED_ADMIN_EMAIL'), 'password' => env('SEED_ADMIN_PASSWORD')],
        ['role' => 'Depo Görevlisi', 'email' => env('SEED_WAREHOUSE_EMAIL'), 'password' => env('SEED_WAREHOUSE_PASSWORD')],
    ],

    // Demo modunda kapalı olan işlemler (rota adları)
    'blocked_routes' => [
        'users.store', 'users.update', 'users.destroy',
        'profile.update', 'profile.destroy',
        'password.update', 'password.email', 'password.store',
    ],
];
