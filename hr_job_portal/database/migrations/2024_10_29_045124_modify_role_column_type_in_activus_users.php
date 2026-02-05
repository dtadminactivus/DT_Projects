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
        Schema::table('activus_users', function (Blueprint $table) {
            $table->integer('role')->default(1)->change(); // Change 'role' to integer with default
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('activus_users', function (Blueprint $table) {
            $table->string('role')->change(); // Revert 'role' to string if needed
        });
    }
};
