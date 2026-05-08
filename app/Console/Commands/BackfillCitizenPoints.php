<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Pickup;
use App\Models\UserPoint;
use App\Models\User;

class BackfillCitizenPoints extends Command
{
    protected $signature   = 'points:backfill';
    protected $description = 'Backfill citizen points for all completed pickups that have no points record yet.';

    public function handle(): void
    {
        // Fetch all completed pickups that have a citizen assigned
        $pickups = Pickup::where('status', 'completed')
            ->whereNotNull('citizen_id')
            ->get();

        $inserted = 0;
        $skipped  = 0;

        foreach ($pickups as $pickup) {
            // Verify citizen exists and has the citizen role
            $citizen = User::find($pickup->citizen_id);
            if (!$citizen || $citizen->role !== 'citizen') {
                $skipped++;
                continue;
            }

            $reason = "Pickup #{$pickup->id} Completed";

            // Skip if points for this pickup already exist
            if (UserPoint::where('user_id', $citizen->id)->where('reason', $reason)->exists()) {
                $skipped++;
                continue;
            }

            // Calculate points using the same formula as the live system
            $basePoints  = 10;
            $weightPoints = (int) floor($pickup->weight_kg ?? 0);
            $typeBonus   = 0;

            $wasteType = strtolower($pickup->waste_type ?? '');
            if ($wasteType === 'recyclable') $typeBonus = 5;
            if ($wasteType === 'organic')    $typeBonus = 3;

            $totalPoints = $basePoints + $weightPoints + $typeBonus;

            UserPoint::create([
                'user_id'    => $citizen->id,
                'points'     => $totalPoints,
                'reason'     => $reason,
                'created_at' => $pickup->updated_at, // Use original completion timestamp
                'updated_at' => $pickup->updated_at,
            ]);

            $inserted++;
        }

        $this->info("✅ Backfill complete: {$inserted} point record(s) inserted, {$skipped} already existed or skipped.");
    }
}
