<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GeneratePredictionsJob;
use App\Models\Prediction;
use App\Models\WasteRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PredictionController extends Controller
{
    public function index()
    {
        $predictions = Cache::store('redis')->remember('admin_predictions', 3600, function () {
            return Prediction::orderByDesc('forecast_date')->take(50)->get();
        });
        return response()->json($predictions);
    }

    public function compare()
    {
        // Compare predicted vs actual for the last 7 days
        $comparison = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $predicted = Prediction::whereDate('forecast_date', $date)->avg('predicted_weight');
            $actual = WasteRecord::whereDate('collection_date', $date)->sum('weight');
            $comparison[] = ['date' => $date, 'predicted' => round($predicted, 2), 'actual' => round($actual, 2)];
        }
        return response()->json($comparison);
    }

    public function triggerGeneration()
    {
        GeneratePredictionsJob::dispatch();
        return response()->json(['message' => 'Prediction generation job dispatched.']);
    }

    public function highLoadZones()
    {
        $zones = Prediction::whereDate('forecast_date', today())
            ->orderByDesc('predicted_weight')
            ->take(10)
            ->get();
        return response()->json($zones);
    }
}
