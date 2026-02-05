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
            //
            $table->string('client_role_id')->nullable()->after('request'); 
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('candidates_details', function (Blueprint $table) {
            //
            $table->dropColumn('Client_role_id');
        });
    }
};
