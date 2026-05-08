<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    protected $guarded = [];

    public function citizen()
    {
        return $this->belongsTo(User::class, 'citizen_id');
    }
}
