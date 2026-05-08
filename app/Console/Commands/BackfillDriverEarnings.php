<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Pickup;
use App\Models\DriverEarning;
use App\Models\SystemConfiguration;

class BackfillDriverEarnings extends Command
{
    protected $signature   = 'earnings:backfill';
    protected $description = 'Backfill driver earnings for all completed pickups that have no earnings record yet.';

    public function handle(): void
    {
        // Load waste plant location for distance calculation
        $wastePlantConfig = SystemConfiguration::where('key', 'waste_plant_location')->first();
        $plantCoords      = $wastePlantConfig ? json_decode($wastePlantConfig->value, true) : ['lat' => 31.3, 'lng' => 75.6];
        $plantLat         = $plantCoords['lat'];
        $plantLng         = $plantCoords['lng'];

        // Fetch all completed pickups that had a driver assigned
        $pickups = Pickup::with('bin')
            ->where('status', 'completed')
            ->whereNotNull('driver_id')
            ->get();

        $inserted  = 0;
        $skipped   = 0;

        foreach ($pickups as $pickup) {
            $description = "Pickup #{$pickup->id} Completed";

            // Skip if an earning for this pickup already exists
            if (DriverEarning::where('driver_id', $pickup->driver_id)
                             ->where('description', 'like', "Pickup #{$pickup->id}%")
                             ->exists()) {
                $skipped++;
                continue;
            }

            $bin        = $pickup->bin;
            $distanceKm = 0;

            if ($bin && $bin->latitude && $bin->longitude) {
                $dLat = deg2rad($plantLat - $bin->latitude);
                $dLng = deg2rad($plantLng - $bin->longitude);
                $a    = sin($dLat / 2) ** 2
                      + cos(deg2rad($bin->latitude)) * cos(deg2rad($plantLat)) * sin($dLng / 2) ** 2;
                $distanceKm = round(6371 * 2 * atan2(sqrt($a), sqrt(1 - $a)), 2);
            }

            $weight        = $pickup->weight_kg ?? 0;
            $earningAmount = round(50 + (2 * $weight) + (5 * $distanceKm), 2);

            DriverEarning::create([
                'driver_id'   => $pickup->driver_id,
                'amount'      => $earningAmount,
                'description' => "Pickup #{$pickup->id} — {$distanceKm} km · {$weight} kg (backfilled)",
                'created_at'  => $pickup->updated_at, // Use the original completion timestamp
                'updated_at'  => $pickup->updated_at,
            ]);

            $inserted++;
        }

        $this->info("✅ Backfill complete: {$inserted} earning(s) inserted, {$skipped} already existed.");
    }
}
