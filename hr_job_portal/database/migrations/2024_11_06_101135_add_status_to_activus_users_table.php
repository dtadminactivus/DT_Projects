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
            $table->enum('status', ['approve', 'reject'])->nullable()->default(null)->after('email_verified_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('activus_users', function (Blueprint $table) {
            $table->dropColumn('status'); // Remove 'status' column
        });
    }
};
