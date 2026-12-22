<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Permissions oluştur
        $permissions = [
            // Siparişler
            'view_orders',
            'update_order_status',
            
            // Ürünler
            'view_products',
            'view_product_details',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Depo Görevlisi Rolü
        $warehouseRole = Role::firstOrCreate(['name' => 'warehouse_officer']);
        
        // Depo Görevlisine izinleri ata
        $warehouseRole->syncPermissions([
            'view_orders',
            'update_order_status',
            'view_products',
            'view_product_details',
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Opsiyonel: rollback için
        $warehouseRole = Role::where('name', 'warehouse_officer')->first();
        if ($warehouseRole) {
            $warehouseRole->delete();
        }
    }
};