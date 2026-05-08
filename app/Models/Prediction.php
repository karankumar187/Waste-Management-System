<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Prediction extends Model
{
    protected $guarded = [];

    protected $casts = [
        'forecast_date' => 'date',
    ];
}
