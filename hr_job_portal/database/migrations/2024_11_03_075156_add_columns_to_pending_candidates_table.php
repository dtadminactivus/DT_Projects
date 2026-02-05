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
            $table->string('contact')->after('email');
            $table->string('location')->after('position');
            $table->string('native_location')->after('location');
            $table->string('current_location')->after('native_location');
            $table->tinyInteger('opt_relocation')->default(0)->after('current_location');
            $table->string('file_name')->after('opt_relocation');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pending_candidates', function (Blueprint $table) {
            $table->dropColumn([
                'contact',
                'location',
                'native_location',
                'current_location',
                'opt_relocation',
                'file_name'
            ]);
        });
    }
};
