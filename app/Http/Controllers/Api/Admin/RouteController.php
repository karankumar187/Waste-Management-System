<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\OptimizeRouteJob;
use App\Models\Route;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RouteController extends Controller
{
    public function index()
    {
        return response()->json(
            Route::with('driver')->orderByDesc('date')->paginate(20)
        );
    }

    public function show(Route $route)
    {
        return response()->json($route->load('driver'));
    }

    public function triggerOptimization(Request $request)
    {
        $data = $request->validate([
            'driver_id' => 'required|exists:users,id',
            'bin_ids'   => 'required|array|min:1',
            'bin_ids.*' => 'exists:bins,id',
        ]);

        $driver = User::findOrFail($data['driver_id']);
        OptimizeRouteJob::dispatch($driver, $data['bin_ids']);

        return response()->json(['message' => 'Route optimization job dispatched.']);
    }

    public function forceRecompute(Route $route)
    {
        $driver = $route->driver;
        $binIds = collect($route->optimized_path)
            ->filter(fn($node) => str_starts_with($node, 'bin_'))
            ->map(fn($node) => str_replace('bin_', '', $node))
            ->values()
            ->toArray();

        Cache::store('redis')->forget('route_driver_' . $driver->id);
        OptimizeRouteJob::dispatch($driver, $binIds);

        return response()->json(['message' => 'Route recomputation triggered.']);
    }
}
