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
        Schema::table('candidates_details', function (Blueprint $table) {
            $table->string('status')->default('pending')->after('file_name');  // Status (e.g., 'pending', 'reviewed', etc.)
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('candidates_details', function (Blueprint $table) {
            $table->dropColumn('pending');
        });
    }
};
