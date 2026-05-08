<?php

namespace App\Listeners;

use App\Events\WasteCollected;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class UpdateAnalyticsData implements ShouldQueue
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
    public function handle(WasteCollected $event): void
    {
        $record = $event->wasteRecord;
        $bin = $record->bin;
        
        // Simulating analytics update by resetting the bin's fill level after collection
        $bin->update(['fill_level' => 0]);
        
        Log::info("Analytics updated for Bin ID: {$bin->id} after collection of {$record->weight}kg.");
    }
}
