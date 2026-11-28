<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homepage_contents', function (Blueprint $table): void {
            $table->id();
            $table->string('page_key')->unique();
            $table->string('title', 150);
            $table->text('paragraph');
            $table->unsignedSmallInteger('title_font_size')->default(74);
            $table->string('title_color', 7)->default('#0d2236');
            $table->string('paragraph_color', 7)->default('#52616f');
            $table->string('hero_image')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_contents');
    }
};
