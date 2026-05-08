<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Bin extends Model
{
    protected $guarded = [];

    public function pickups()
    {
        return $this->hasMany(Pickup::class);
    }

    public function wasteRecords()
    {
        return $this->hasMany(WasteRecord::class);
    }
}
