<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class IntegrationController extends Controller
{
    public function index()
    {
        // Mock health check for external APIs
        $integrations = [
            [
                'name' => 'Groq AI Prediction API',
                'status' => env('GROQ_API_KEY') ? 'healthy' : 'unconfigured',
                'last_check' => now()->toIso8601String(),
            ],
            [
                'name' => 'OSM Routing Engine',
                'status' => 'healthy',
                'last_check' => now()->toIso8601String(),
            ],
            [
                'name' => 'SMS Gateway',
                'status' => 'offline',
                'last_check' => now()->toIso8601String(),
            ]
        ];

        return response()->json($integrations);
    }

    public function triggerPrediction()
    {
        // This simulates triggering the Groq AI Job manually
        \App\Jobs\GeneratePredictionsJob::dispatch();
        
        return response()->json(['message' => 'Prediction generation triggered manually.']);
    }
}
