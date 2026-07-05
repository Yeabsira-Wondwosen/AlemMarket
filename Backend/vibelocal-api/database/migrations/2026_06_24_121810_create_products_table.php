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
    Schema::create('products', function (Blueprint $table) {
        $table->id();
        // Relational foreign key: Links the product to the vendor (User) who created it
        $table->foreignId('user_id')->constrained()->onDelete('cascade'); 
        $table->string('title');
        $table->text('description');
        $table->decimal('price', 10, 2);
        $table->string('image_url'); // A simple text URL to save time instead of complex file uploads
        $table->string('category'); 
        $table->timestamps();
        $table->string('subcategory')->nullable()->after('category');
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
