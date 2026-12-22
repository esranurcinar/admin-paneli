<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Spatie\Permission\PermissionRegistrar;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Testler derlenmiş arayüz dosyalarına (public/build) ihtiyaç duymasın
        $this->withoutVite();

        // Her test temiz bir rol/izin önbelleğiyle başlasın
        $this->app->make(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
