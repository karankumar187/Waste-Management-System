<?php
namespace App\Http\Controllers\Api\Driver;

use App\Http\Controllers\Controller;
use App\Events\DriverLocationUpdated;
use App\Models\DriverLocation;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function update(Request $request)
    {
        $data = $request->validate([
            'latitude'  => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $location = DriverLocation::create([
            'driver_id'   => $request->user()->id,
            'latitude'    => $data['latitude'],
            'longitude'   => $data['longitude'],
            'recorded_at' => now(),
        ]);

        event(new DriverLocationUpdated($location));

        return response()->json($location);
    }

    public function current(Request $request, $driverId)
    {
        $location = DriverLocation::where('driver_id', $driverId)
            ->latest('recorded_at')
            ->first();

        return response()->json($location);
    }
}
