<?php

namespace App\Services\Prediction;

use App\Models\Prediction;
use App\Models\WasteRecord;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PredictionService
{
    /**
     * Generate predictions for all areas/bins based on historical data using Groq API
     */
    public function generateDailyPredictions()
    {
        // For MVP, we'll group historical data by Bin
        $bins = \App\Models\Bin::with(['wasteRecords' => function($query) {
            $query->orderBy('collection_date', 'desc')->limit(10);
        }])->get();

        foreach ($bins as $bin) {
            $records = $bin->wasteRecords->pluck('weight')->toArray();
            
            if (empty($records)) {
                continue; // Not enough data
            }

            $predictedWeight = $this->callGroqApi($bin->location_name, $records);

            if ($predictedWeight !== null) {
                Prediction::create([
                    'area_name' => $bin->location_name,
                    'forecast_date' => now()->addDay()->toDateString(),
                    'predicted_weight' => $predictedWeight,
                ]);
            }
        }
    }

    /**
     * Calls Groq API to predict the next value
     */
    private function callGroqApi(string $location, array $historicalWeights): ?float
    {
        $apiKey = env('GROQ_API_KEY');
        
        if (empty($apiKey) || $apiKey === 'your-groq-api-key') {
            Log::warning("Groq API key not set. Skipping prediction for {$location}.");
            return array_sum($historicalWeights) / count($historicalWeights); // Fallback average
        }

        $dataString = implode(', ', $historicalWeights);
        $prompt = "You are an AI trained to predict waste generation. The recent waste collection weights (in kg) for location '{$location}' are: [{$dataString}]. Based on this trend, predict the exact weight for the next collection. Return ONLY a single number representing the predicted weight in kg, with up to 2 decimal places. No extra text.";

        try {
            $response = Http::withToken($apiKey)
                ->post('https://api.groq.com/openai/v1/chat/completions', [
                    'model' => 'llama3-8b-8192', // Using a fast, free Groq model
                    'messages' => [
                        ['role' => 'system', 'content' => 'You are a data prediction assistant. Always respond with only the numerical value.'],
                        ['role' => 'user', 'content' => $prompt]
                    ],
                    'temperature' => 0.1,
                    'max_tokens' => 10,
                ]);

            if ($response->successful()) {
                $result = $response->json('choices.0.message.content');
                // Clean the output to ensure we just have the number
                $numericValue = preg_replace('/[^0-9.]/', '', $result);
                return is_numeric($numericValue) ? (float)$numericValue : null;
            }
            
            Log::error('Groq API Error: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('Prediction Exception: ' . $e->getMessage());
        }

        return null;
    }
}
