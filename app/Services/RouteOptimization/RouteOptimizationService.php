<?php

namespace App\Services\RouteOptimization;

use App\Models\Bin;
use App\Models\Route;
use App\Models\User;
use Illuminate\Support\Facades\Cache;

class RouteOptimizationService
{
    /**
     * Calculate and store the optimal route for a driver visiting multiple bins
     */
    public function optimizeDriverRoute(User $driver, array $binIds): Route
    {
        // 1. Fetch bins
        $bins = Bin::whereIn('id', $binIds)->get();
        
        // 2. Build Graph
        $graph = new Graph();
        
        // Setup depot/starting location (for simulation, let's assume depot is node 'depot')
        $graph->addNode('depot');
        
        // In a real application, you'd use a distance matrix API here (e.g. Google Maps/OSRM)
        // We will simulate the distances using Euclidean distance for this MVP
        $locations = ['depot' => ['lat' => 0, 'lng' => 0]];
        foreach ($bins as $bin) {
            $locations['bin_' . $bin->id] = ['lat' => (float)$bin->latitude, 'lng' => (float)$bin->longitude];
        }
        
        // Add edges between all points (fully connected graph for TSP-like behavior)
        foreach ($locations as $id1 => $loc1) {
            foreach ($locations as $id2 => $loc2) {
                if ($id1 !== $id2) {
                    $distance = $this->calculateDistance($loc1['lat'], $loc1['lng'], $loc2['lat'], $loc2['lng']);
                    $graph->addEdge($id1, $id2, $distance);
                }
            }
        }
        
        // 3. Find Route using Dijkstra (Nearest Neighbor approach for multiple stops)
        // A true TSP is NP-hard, but we can iteratively find the nearest neighbor using Dijkstra.
        $dijkstra = new Dijkstra($graph);
        
        $unvisited = array_keys($locations);
        $unvisited = array_filter($unvisited, fn($v) => $v !== 'depot');
        
        $currentLocation = 'depot';
        $finalPath = ['depot'];
        
        while (!empty($unvisited)) {
            $distances = $dijkstra->shortestPath($currentLocation)['distances'];
            
            // Find closest unvisited node
            $closestNode = null;
            $minDist = INF;
            foreach ($unvisited as $node) {
                if ($distances[$node] < $minDist) {
                    $minDist = $distances[$node];
                    $closestNode = $node;
                }
            }
            
            $finalPath[] = $closestNode;
            $currentLocation = $closestNode;
            $unvisited = array_filter($unvisited, fn($v) => $v !== $closestNode);
        }
        
        // Return to depot
        $finalPath[] = 'depot';
        
        // 4. Store Route
        $route = Route::create([
            'driver_id' => $driver->id,
            'date' => now()->toDateString(),
            'optimized_path' => $finalPath,
            'status' => 'pending'
        ]);
        
        // 5. Cache in Redis
        Cache::store('redis')->put('route_driver_' . $driver->id, $route, now()->addDay());
        
        return $route;
    }
    
    /**
     * Haversine formula to calculate distance between two lat/lng points
     */
    private function calculateDistance($lat1, $lon1, $lat2, $lon2)
    {
        $earthRadius = 6371; // km
        
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        
        $a = sin($dLat/2) * sin($dLat/2) +
             cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
             sin($dLon/2) * sin($dLon/2);
             
        $c = 2 * atan2(sqrt($a), sqrt(1-$a));
        $dist = $earthRadius * $c;
        
        return $dist;
    }
}
