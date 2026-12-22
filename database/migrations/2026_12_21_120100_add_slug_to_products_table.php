<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('slug')->nullable()->unique()->after('name');
        });

        // Mevcut ürünlere okunabilir adres üret: "kablosuz-kulaklik-anc-1"
        DB::table('products')->orderBy('id')->get(['id', 'name'])->each(function ($product) {
            DB::table('products')->where('id', $product->id)->update([
                'slug' => (Str::slug($product->name) ?: 'urun') . '-' . $product->id,
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropUnique(['slug']);
            $table->dropColumn('slug');
        });
    }
};
