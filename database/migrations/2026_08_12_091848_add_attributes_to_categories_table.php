<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->integer('critical_stock_level')->default(10)->after('is_active');
            $table->json('attributes')->nullable()->after('critical_stock_level');
            
            // Örnek:
            // attributes: [
            //   "Ekran Boyutu",
            //   "Çözünürlük",
            //   "Panel Tipi",
            //   "Hızı",
            //   "Smart TV"
            // ]
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn(['critical_stock_level', 'attributes']);
        });
    }
};
