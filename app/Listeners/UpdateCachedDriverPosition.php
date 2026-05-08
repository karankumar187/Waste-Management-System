<?php

namespace App\Listeners;

use App\Events\DriverLocationUpdated;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Cache;

class UpdateCachedDriverPosition implements ShouldQueue
{
    public function handle(DriverLocationUpdated $event): void
    {
        $location = $event->location;

        // Cache the driver's location for 5 minutes
        Cache::put(
            "driver_location_{$location->driver_id}",
            [
                'latitude'  => $location->latitude,
                'longitude' => $location->longitude,
                'updated_at'=> $location->recorded_at,
            ],
            now()->addMinutes(5)
        );
    }
}
