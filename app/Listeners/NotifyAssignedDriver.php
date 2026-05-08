<?php

namespace App\Listeners;

use App\Events\PickupScheduled;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class NotifyAssignedDriver implements ShouldQueue
{
    /**
     * Create the event listener.
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     */
    public function handle(PickupScheduled $event): void
    {
        $pickup = $event->pickup;
        
        // Simulating notification (in real world, use Mail/SMS/Push Notification via Notification facade)
        if ($pickup->driver) {
            Log::info("Driver {$pickup->driver->name} notified of new pickup scheduled at Bin ID: {$pickup->bin_id}");
        }
    }
}
