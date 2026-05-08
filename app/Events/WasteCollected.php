<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class WasteCollected
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public \App\Models\WasteRecord $wasteRecord;

    /**
     * Create a new event instance.
     */
    public function __construct(\App\Models\WasteRecord $wasteRecord)
    {
        $this->wasteRecord = $wasteRecord;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('channel-name'),
        ];
    }
}
