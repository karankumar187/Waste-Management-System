<?php

namespace App\Listeners;

use App\Events\ComplaintRaised;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class NotifyAdminOfComplaint implements ShouldQueue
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
    public function handle(ComplaintRaised $event): void
    {
        $complaint = $event->complaint;
        
        // Simulating notification
        Log::info("Admin notified of new complaint from Citizen {$complaint->citizen_id}: {$complaint->title}");
    }
}
