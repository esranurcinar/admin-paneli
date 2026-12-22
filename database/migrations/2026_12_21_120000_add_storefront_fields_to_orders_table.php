<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Sipariş anındaki teslimat adresi (adres sonradan değişse de sipariş değişmez)
            $table->text('shipping_address')->nullable()->after('status');
            // Ödeme yöntemi: kapida_odeme | havale (panelden oluşturulan eski siparişlerde boş)
            $table->string('payment_method')->nullable()->after('shipping_address');
            $table->decimal('shipping_fee', 10, 2)->default(0)->after('total_amount');
            // Siparişin nereden geldiği: panel | web
            $table->string('source')->default('panel')->after('payment_method');
            $table->text('note')->nullable()->after('source');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['shipping_address', 'payment_method', 'shipping_fee', 'source', 'note']);
        });
    }
};
