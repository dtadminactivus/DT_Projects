<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateActivusUsersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('activus_users', function (Blueprint $table) {
            $table->id();  // Primary key
            $table->string('name');
            $table->string('email')->unique();  // Unique email
            $table->string('password');
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();  // For "remember me" functionality
            $table->timestamps();  // Created and updated timestamps
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('activus_users');
    }
}