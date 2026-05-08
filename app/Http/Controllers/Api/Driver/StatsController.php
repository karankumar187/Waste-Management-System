<?php
namespace App\Http\Controllers\Api\Driver;

use App\Http\Controllers\Controller;
use App\Models\Pickup;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function index(Request $request)
    {
        $driverId = $request->user()->id;

        $todayCompleted = Pickup::where('driver_id', $driverId)
            ->whereDate('completed_at', today())
            ->where('status', 'completed')
            ->count();

        $todayMissed = Pickup::where('driver_id', $driverId)
            ->whereDate('created_at', today())
            ->where('status', 'missed')
            ->count();

        $todayPending = Pickup::where('driver_id', $driverId)
            ->where('status', 'pending')
            ->count();

        $totalCompleted = Pickup::where('driver_id', $driverId)->where('status', 'completed')->count();
        $avgRating = Pickup::where('driver_id', $driverId)
            ->whereNotNull('citizen_rating')
            ->avg('citizen_rating');

        return response()->json([
            'today_completed' => $todayCompleted,
            'today_missed'    => $todayMissed,
            'today_pending'   => $todayPending,
            'total_completed' => $totalCompleted,
            'avg_rating'      => round($avgRating, 1),
        ]);
    }
}
