<?php

return [
    // Vitrinde görünen mağaza adı
    'name' => env('SHOP_NAME', 'Pera'),

    // Kargo: bu tutar ve üzeri siparişlerde kargo ücretsiz
    'free_shipping_threshold' => (float) env('SHOP_FREE_SHIPPING_THRESHOLD', 1000),
    'shipping_fee' => (float) env('SHOP_SHIPPING_FEE', 49.90),

    // Tek üründen sepete eklenebilecek en fazla adet
    'max_quantity_per_item' => 10,

    'payment_methods' => [
        'kapida_odeme' => 'Kapıda ödeme',
        'havale' => 'Havale / EFT',
    ],

    // Havale bilgileri: örnek değerlerdir, gerçek mağazada .env üzerinden ayarlanmalıdır
    'bank' => [
        'name' => env('SHOP_BANK_NAME', 'Örnek Bank'),
        'holder' => env('SHOP_BANK_HOLDER', 'Pera Mağazacılık Ltd. Şti.'),
        'iban' => env('SHOP_BANK_IBAN', 'TR00 0000 0000 0000 0000 0000 00'),
    ],
];
