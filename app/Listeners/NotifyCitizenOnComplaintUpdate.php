<?php

namespace App\Listeners;

use App\Events\ComplaintStatusChanged;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Log;

class NotifyCitizenOnComplaintUpdate implements ShouldQueue
{
    public function handle(ComplaintStatusChanged $event): void
    {
        $complaint = $event->complaint;

        // Simulate notification
        Log::info("Citizen {$complaint->citizen_id} notified: Complaint {$complaint->id} status changed to {$complaint->status}");
    }
}
