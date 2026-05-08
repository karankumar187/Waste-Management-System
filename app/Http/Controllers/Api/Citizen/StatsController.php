<?php
namespace App\Http\Controllers\Api\Citizen;

use App\Http\Controllers\Controller;
use App\Models\Pickup;
use App\Models\UserPoint;
use App\Models\WasteRecord;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $totalPickups     = Pickup::where('citizen_id', $userId)->count();
        $completedPickups = Pickup::where('citizen_id', $userId)->where('status', 'completed')->count();
        $missedPickups    = Pickup::where('citizen_id', $userId)->where('status', 'missed')->count();
        $totalPoints      = UserPoint::where('user_id', $userId)->sum('points');

        $wasteByType = Pickup::where('citizen_id', $userId)
            ->where('status', 'completed')
            ->selectRaw('waste_type, count(*) as count')
            ->groupBy('waste_type')
            ->pluck('count', 'waste_type');

        return response()->json([
            'total_pickups'     => $totalPickups,
            'completed_pickups' => $completedPickups,
            'missed_pickups'    => $missedPickups,
            'total_points'      => $totalPoints,
            'waste_by_type'     => $wasteByType,
        ]);
    }

    public function points(Request $request)
    {
        return response()->json(
            UserPoint::where('user_id', $request->user()->id)->orderByDesc('created_at')->get()
        );
    }
}
