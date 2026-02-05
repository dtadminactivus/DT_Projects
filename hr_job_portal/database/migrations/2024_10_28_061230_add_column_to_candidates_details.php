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
            $table->string('qualification')->nullable()->after('gender');
            $table->string('exp')->nullable()->after('qualification');
            $table->string('native_location')->nullable()->after('location');
            $table->string('current_location')->nullable()->after('native_location');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('candidates_details', function (Blueprint $table) {
            $table->dropColumn(['qualification','exp','native_location','current_location']);
        });
    }
};
