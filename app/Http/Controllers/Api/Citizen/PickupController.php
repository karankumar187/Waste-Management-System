<?php
namespace App\Http\Controllers\Api\Citizen;

use App\Http\Controllers\Controller;
use App\Events\PickupScheduled;
use App\Models\Pickup;
use App\Models\Bin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PickupController extends Controller
{
    public function index(Request $request)
    {
        $pickups = Pickup::with(['bin', 'driver'])
            ->where('citizen_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();
        return response()->json($pickups);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'bin_id'       => 'required|exists:bins,id',
            'waste_type'   => 'required|in:dry,wet,hazardous',
            'is_scheduled' => 'boolean',
            'scheduled_at' => 'nullable|date|after:now',
            'notes'        => 'nullable|string|max:500',
            'image'        => 'nullable|image|max:2048',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('pickup-images', 'public');
        }

        $pickup = Pickup::create([
            'bin_id'       => $data['bin_id'],
            'citizen_id'   => $request->user()->id,
            'waste_type'   => $data['waste_type'],
            'is_scheduled' => $data['is_scheduled'] ?? false,
            'scheduled_at' => $data['scheduled_at'] ?? null,
            'notes'        => $data['notes'] ?? null,
            'image_path'   => $imagePath,
            'status'       => 'pending',
        ]);

        // Fire event — triggers route optimization + driver notification
        event(new PickupScheduled($pickup));

        return response()->json($pickup->load('bin'), 201);
    }

    public function show(Request $request, Pickup $pickup)
    {
        $this->authorize('view', $pickup);
        return response()->json($pickup->load(['bin', 'driver']));
    }

    public function cancel(Request $request, Pickup $pickup)
    {
        abort_if($pickup->citizen_id !== $request->user()->id, 403);
        abort_if($pickup->status !== 'pending', 422, 'Only pending pickups can be cancelled.');
        $pickup->update(['status' => 'missed']);
        return response()->json(['message' => 'Pickup cancelled.']);
    }

    public function reschedule(Request $request, Pickup $pickup)
    {
        abort_if($pickup->citizen_id !== $request->user()->id, 403);
        $data = $request->validate(['scheduled_at' => 'required|date|after:now']);
        $pickup->update(['scheduled_at' => $data['scheduled_at']]);
        return response()->json($pickup);
    }

    public function history(Request $request)
    {
        $pickups = Pickup::with(['bin', 'driver'])
            ->where('citizen_id', $request->user()->id)
            ->where('status', 'completed')
            ->orderByDesc('completed_at')
            ->get();
        return response()->json($pickups);
    }

    public function rate(Request $request, Pickup $pickup)
    {
        abort_if($pickup->citizen_id !== $request->user()->id, 403);
        abort_if($pickup->status !== 'completed', 422, 'Can only rate completed pickups.');
        $data = $request->validate(['rating' => 'required|numeric|min:1|max:5']);
        $pickup->update(['citizen_rating' => $data['rating']]);
        return response()->json(['message' => 'Thank you for your feedback!']);
    }
}
