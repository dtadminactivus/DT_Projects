<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PendingCandidateDetails extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'pending_candidates';

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'id',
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
        'file_name',
        'requested_by',
        'status',
        'notiify_status',
        'client_role_id'
    ];

    /**
     * The attributes that should be cast to native types.
     *
     * @var array
     */
    protected $casts = [
        'applied_on' => 'datetime',
        'status' => 'string',
    ];
}
