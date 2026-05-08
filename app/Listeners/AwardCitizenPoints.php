<?php

namespace App\Listeners;

use App\Events\PickupCompleted;
use App\Models\UserPoint;
use Illuminate\Contracts\Queue\ShouldQueue;

class AwardCitizenPoints implements ShouldQueue
{
    public function handle(PickupCompleted $event): void
    {
        $pickup = $event->pickup;

        if ($pickup->citizen_id) {
            // Check if properly segregated based on driver notes
            $points = 10; // Base points for completed pickup
            $reason = 'completed_pickup';

            if ($pickup->driver_notes && stripos($pickup->driver_notes, 'well segregated') !== false) {
                $points += 20;
                $reason = 'proper_segregation';
            }

            UserPoint::create([
                'user_id' => $pickup->citizen_id,
                'points'  => $points,
                'reason'  => $reason,
            ]);
        }
    }
}
