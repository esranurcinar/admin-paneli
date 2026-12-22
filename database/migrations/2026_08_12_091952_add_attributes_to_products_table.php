<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // "attributes" sütunu create_products_table içinde zaten tanımlı.
        // Eski veritabanlarında yoksa eklenir, varsa atlanır.
        if (Schema::hasColumn('products', 'attributes')) {
            return;
        }

        Schema::table('products', function (Blueprint $table) {
            $table->json('attributes')->nullable()->after('description');
        });
    }

    public function down(): void
    {
        // Sütun create_products_table'a ait olduğu için burada silinmez.
    }
};
