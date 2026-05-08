<?php
namespace App\Http\Controllers\Api\Driver;

use App\Http\Controllers\Controller;
use App\Models\Route;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RouteController extends Controller
{
    public function myRoute(Request $request)
    {
        $driverId = $request->user()->id;

        // Try Redis cache first
        $cached = Cache::store('redis')->get('route_driver_' . $driverId);
        if ($cached) {
            return response()->json(['source' => 'cache', 'route' => $cached]);
        }

        $route = Route::where('driver_id', $driverId)
            ->whereDate('date', today())
            ->with('driver')
            ->first();

        if (!$route) {
            return response()->json(['message' => 'No route assigned for today.'], 404);
        }

        return response()->json(['source' => 'db', 'route' => $route]);
    }

    public function allRoutes(Request $request)
    {
        $routes = Route::where('driver_id', $request->user()->id)
            ->orderByDesc('date')
            ->get();
        return response()->json($routes);
    }
}
