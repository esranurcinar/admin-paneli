<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('addresses', function (Blueprint $table) {
            $table->id();
            
            // Müşteri ilişkisi (Customer tablosuna bağlanıyor)
            $table->foreignId('customer_id')->constrained()->onDelete('cascade'); 
            
            $table->string('title'); // Örn: Merkez Depo, Kadıköy Şube, Ev
            $table->string('type')->default('shipping'); // shipping (teslimat), billing (fatura)
            $table->string('name_surname'); // Alıcı Ad Soyad
            $table->string('phone');
            $table->string('city'); // İl
            $table->string('district'); // İlçe
            $table->text('full_address'); // Açık Adres
            $table->string('zip_code')->nullable();
            
            // Kurumsal Fatura / B2B Alanları
            $table->string('company_name')->nullable();
            $table->string('tax_office')->nullable();
            $table->string('tax_number')->nullable();

            $table->boolean('is_default')->default(false); // Varsayılan adres mi?
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('addresses');
    }
};