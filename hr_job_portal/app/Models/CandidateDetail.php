<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CandidateDetail extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'candidates_details';

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'job_id',
        'applied_on',
        'name',
        'email',
        'contact',
        'gender',
        'qualification',
        'exp',
        'position',
        'location',
        'native_location',
        'current_location',
        'opt_relocation',
        'file_name',
        'status',
        'request',
        'client_role_id'
    ];

    /**
     * The attributes that should be cast to native types.
     *
     * @var array
     */
    protected $casts = [
        'applied_on' => 'datetime',
        'opt_relocation' => 'boolean',
    ];
}
