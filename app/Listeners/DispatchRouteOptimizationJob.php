<?php

namespace App\Listeners;

use App\Events\PickupScheduled;
use App\Jobs\OptimizeRouteJob;
use App\Models\Pickup;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class DispatchRouteOptimizationJob implements ShouldQueue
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
        $driver = $event->pickup->driver;
        if ($driver) {
            // Re-optimize route for the assigned driver containing all their pending pickups
            $pendingPickups = Pickup::where('driver_id', $driver->id)
                                    ->where('status', 'pending')
                                    ->pluck('bin_id')->toArray();
            
            if (!empty($pendingPickups)) {
                OptimizeRouteJob::dispatch($driver, $pendingPickups);
            }
        }
    }
}
