<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pickup;
use App\Models\WasteRecord;
use App\Models\Complaint;
use App\Models\Bin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class AnalyticsController extends Controller
{
    public function dashboard()
    {
        $data = Cache::store('redis')->remember('admin_dashboard_stats', 300, function () {
            return [
                'total_bins'           => Bin::count(),
                'active_bins'          => Bin::where('status', 'active')->count(),
                'total_pickups'        => Pickup::count(),
                'completed_today'      => Pickup::where('status','completed')->whereDate('completed_at', today())->count(),
                'missed_pickups'       => Pickup::where('status','missed')->count(),
                'open_complaints'      => Complaint::where('status','open')->count(),
                'waste_collected_week' => WasteRecord::whereBetween('collection_date', [now()->subWeek(), now()])->sum('weight'),
            ];
        });
        return response()->json($data);
    }

    public function wasteByDay()
    {
        $data = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $data[] = [
                'date'   => $date,
                'weight' => WasteRecord::whereDate('collection_date', $date)->sum('weight'),
            ];
        }
        return response()->json($data);
    }

    public function wasteByType()
    {
        $data = Pickup::where('status','completed')
            ->selectRaw('waste_type, count(*) as count')
            ->groupBy('waste_type')
            ->pluck('count','waste_type');
        return response()->json($data);
    }

    public function missedPickupsByArea()
    {
        $data = Pickup::where('status','missed')
            ->with('bin:id,location_name')
            ->selectRaw('bin_id, count(*) as missed_count')
            ->groupBy('bin_id')
            ->orderByDesc('missed_count')
            ->take(10)
            ->get();
        return response()->json($data);
    }

    public function complaintTrends()
    {
        $data = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $data[] = ['date' => $date, 'count' => Complaint::whereDate('created_at', $date)->count()];
        }
        return response()->json($data);
    }
}
