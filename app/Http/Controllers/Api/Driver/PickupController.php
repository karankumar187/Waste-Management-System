<?php
namespace App\Http\Controllers\Api\Driver;

use App\Http\Controllers\Controller;
use App\Events\PickupCompleted;
use App\Events\WasteCollected;
use App\Models\Pickup;
use App\Models\WasteRecord;
use Illuminate\Http\Request;

class PickupController extends Controller
{
    public function index(Request $request)
    {
        $pickups = Pickup::with('bin')
            ->where('driver_id', $request->user()->id)
            ->whereDate('scheduled_at', today())
            ->orWhere(fn($q) => $q->where('driver_id', $request->user()->id)->where('status', 'pending'))
            ->orderBy('status')
            ->get();
        return response()->json($pickups);
    }

    public function updateStatus(Request $request, Pickup $pickup)
    {
        abort_if($pickup->driver_id !== $request->user()->id, 403);

        $data = $request->validate([
            'status'       => 'required|in:in-progress,completed',
            'driver_notes' => 'nullable|string|max:500',
            'weight'       => 'nullable|numeric|min:0',
        ]);

        $pickup->update([
            'status'       => $data['status'],
            'driver_notes' => $data['driver_notes'] ?? $pickup->driver_notes,
            'completed_at' => $data['status'] === 'completed' ? now() : null,
        ]);

        if ($data['status'] === 'completed') {
            // Log waste record
            if (!empty($data['weight'])) {
                $record = WasteRecord::create([
                    'bin_id'          => $pickup->bin_id,
                    'weight'          => $data['weight'],
                    'collection_date' => now(),
                ]);
                event(new WasteCollected($record));
            }
            event(new PickupCompleted($pickup));
        }

        return response()->json($pickup);
    }

    public function reportIncident(Request $request, Pickup $pickup)
    {
        abort_if($pickup->driver_id !== $request->user()->id, 403);

        $data = $request->validate([
            'incident_type' => 'required|string|max:100',
            'driver_notes'  => 'nullable|string|max:500',
        ]);

        $pickup->update([
            'status'        => 'missed',
            'incident_type' => $data['incident_type'],
            'driver_notes'  => $data['driver_notes'] ?? null,
        ]);

        return response()->json(['message' => 'Incident reported.', 'pickup' => $pickup]);
    }
}
