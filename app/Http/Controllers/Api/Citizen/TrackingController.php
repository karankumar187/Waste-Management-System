<?php
namespace App\Http\Controllers\Api\Citizen;

use App\Http\Controllers\Controller;
use App\Models\DriverLocation;
use App\Models\Pickup;
use App\Models\Route;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class TrackingController extends Controller
{
    public function driverLocation(Request $request, $pickupId)
    {
        $pickup = Pickup::findOrFail($pickupId);
        abort_if($pickup->citizen_id !== $request->user()->id, 403);

        if (!$pickup->driver_id) {
            return response()->json(['message' => 'No driver assigned yet.'], 404);
        }

        $location = DriverLocation::where('driver_id', $pickup->driver_id)
            ->latest('recorded_at')
            ->first();

        return response()->json($location);
    }

    public function pickupEta(Request $request, $pickupId)
    {
        $pickup = Pickup::with('driver')->findOrFail($pickupId);
        abort_if($pickup->citizen_id !== $request->user()->id, 403);

        if (!$pickup->driver_id) {
            return response()->json(['eta_minutes' => null, 'message' => 'No driver assigned yet.']);
        }

        // Get cached route
        $cachedRoute = Cache::store('redis')->get('route_driver_' . $pickup->driver_id);
        $eta = $cachedRoute ? 'Within the hour (route active)' : 'Calculating...';

        return response()->json(['eta' => $eta, 'driver' => $pickup->driver?->name]);
    }
}
