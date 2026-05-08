<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WasteRecord extends Model
{
    protected $guarded = [];

    protected $casts = [
        'collection_date' => 'datetime',
    ];

    public function bin()
    {
        return $this->belongsTo(Bin::class);
    }
}
