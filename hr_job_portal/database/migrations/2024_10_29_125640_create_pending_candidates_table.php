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
        Schema::create('pending_candidates', function (Blueprint $table) {
            $table->id();
            $table->string('job_id');
            $table->date('applied_on');
            $table->string('name');
            $table->string('email');
            $table->string('gender');
            $table->string('qualification');
            $table->string('exp');
            $table->string('position');
            $table->string('requested_by')->nullable();
            $table->enum('status', ['approve', 'reject'])->nullable(); // Make status nullable
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pending_candidates');
    }
};
