<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   

    public function up()
{
    Schema::table('pending_candidates', function (Blueprint $table) {
        $table->string('client_role_id')->nullable()->after('notiify_status');; // Adjust the data type if needed
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pending_candidates', function (Blueprint $table) {
            $table->dropColumn('Client_role_id');
        });
    }
};
