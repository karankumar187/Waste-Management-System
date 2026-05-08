<?php

namespace App\Events;

use App\Models\Pickup;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PickupCompleted
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Pickup $pickup)
    {
    }
}
