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
        Schema::table('pending_candidates', function (Blueprint $table) {
            $table->dropColumn('opt_relocation');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pending_candidates', function (Blueprint $table) {
            $table->tinyInteger('opt_relocation')->default(0); // or whatever the default value you want
        });
    }
};
