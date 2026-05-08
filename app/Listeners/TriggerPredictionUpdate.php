<?php

namespace App\Listeners;

use App\Events\WasteCollected;
use App\Jobs\GeneratePredictionsJob;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class TriggerPredictionUpdate implements ShouldQueue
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
        // Trigger a background prediction generation after new data is collected
        GeneratePredictionsJob::dispatch();
    }
}
