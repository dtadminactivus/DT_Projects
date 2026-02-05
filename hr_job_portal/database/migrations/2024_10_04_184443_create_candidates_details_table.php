<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCandidatesDetailsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('candidates_details', function (Blueprint $table) {
            $table->id();  // Auto-increment ID
            $table->string('job_id');  // Foreign key to jobs table
            $table->timestamp('applied_on')->nullable();  // Date when the candidate applied
            $table->string('name');  // Candidate's name
            $table->string('email')->unique();  // Candidate's email
            $table->string('contact')->nullable();  // Candidate's contact number
            $table->string('gender', 10)->nullable();  // Gender (optional)
            $table->string('position');  // Position applied for
            $table->string('location');  // Current location of candidate
            $table->boolean('opt_relocation')->default(false);  // Opted for relocation (Yes/No)
            $table->string('file_name')->nullable();  // File name of the resume or any related file
            $table->string('status')->default('pending');  // Status (e.g., 'pending', 'reviewed', etc.)
            $table->timestamps();  // Created and updated timestamps

            // You can also define foreign keys or indexes here if needed
            // $table->foreign('job_id')->references('id')->on('jobs');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('candidates_details');
    }
}