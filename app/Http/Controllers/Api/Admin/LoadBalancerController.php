<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\LoadBalancerLog;
use App\Services\LoadBalancer\LoadBalancerService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class LoadBalancerController extends Controller
{
    private array $nodes = ['server1', 'server2', 'server3'];

    public function status()
    {
        $servers = [];
        foreach ($this->nodes as $node) {
            $servers[$node] = [
                'name'               => $node,
                'active_connections' => Cache::store('redis')->get("lb_connections_{$node}", 0),
                'simulated_failure'  => Cache::store('redis')->get("lb_failed_{$node}", false),
            ];
        }

        $recentLogs = LoadBalancerLog::orderByDesc('created_at')->take(50)->get();
        $distribution = LoadBalancerLog::selectRaw('server, count(*) as total_requests')
            ->groupBy('server')->pluck('total_requests', 'server');
        $currentAlgorithm = Cache::store('redis')->get('lb_algorithm', 'round_robin');

        return response()->json([
            'servers'           => array_values($servers),
            'recent_logs'       => $recentLogs,
            'distribution'      => $distribution,
            'current_algorithm' => $currentAlgorithm,
        ]);
    }

    public function switchAlgorithm(Request $request)
    {
        $data = $request->validate(['algorithm' => 'required|in:round_robin,least_connections']);
        Cache::store('redis')->put('lb_algorithm', $data['algorithm']);
        return response()->json(['message' => 'Algorithm switched to ' . $data['algorithm']]);
    }

    public function simulateFailure(Request $request)
    {
        $data = $request->validate(['server' => 'required|in:server1,server2,server3']);
        Cache::store('redis')->put("lb_failed_{$data['server']}", true, now()->addMinutes(5));
        return response()->json(['message' => "{$data['server']} marked as failed for 5 minutes."]);
    }

    public function simulateTrafficSpike()
    {
        // Simulate 50 requests going through load balancer for testing
        $lbService = new LoadBalancerService();
        $results = [];
        for ($i = 0; $i < 50; $i++) {
            $algorithm = Cache::store('redis')->get('lb_algorithm', 'round_robin');
            $node = $lbService->routeRequest($algorithm);
            $responseTime = rand(50, 500);
            LoadBalancerLog::create([
                'server'             => $node,
                'algorithm'          => $algorithm,
                'endpoint'           => '/api/simulate',
                'response_time_ms'   => $responseTime,
                'active_connections' => Cache::store('redis')->get("lb_connections_{$node}", 0),
            ]);
            $results[] = ['server' => $node, 'response_time_ms' => $responseTime];
        }
        return response()->json(['message' => '50 simulated requests processed.', 'results' => $results]);
    }
}
