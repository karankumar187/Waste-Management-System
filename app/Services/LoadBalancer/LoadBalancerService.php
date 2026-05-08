<?php

namespace App\Services\LoadBalancer;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class LoadBalancerService
{
    private array $nodes = ['server1', 'server2', 'server3'];

    /**
     * Determine which node should handle the request based on the algorithm
     */
    public function routeRequest(string $algorithm = 'round_robin'): string
    {
        if ($algorithm === 'least_connections') {
            return $this->leastConnections();
        }

        return $this->roundRobin();
    }

    /**
     * Round Robin algorithm
     */
    private function roundRobin(): string
    {
        $currentIndex = Cache::get('lb_round_robin_index', 0);
        $node = $this->nodes[$currentIndex];

        $nextIndex = ($currentIndex + 1) % count($this->nodes);
        Cache::put('lb_round_robin_index', $nextIndex);

        return $node;
    }

    /**
     * Least Connections algorithm
     */
    private function leastConnections(): string
    {
        $nodeConnections = [];
        
        foreach ($this->nodes as $node) {
            $connections = Cache::get("lb_connections_{$node}", 0);
            $nodeConnections[$node] = $connections;
        }

        // Find the node with the minimum connections
        asort($nodeConnections);
        return array_key_first($nodeConnections);
    }

    /**
     * Track a new connection to a node
     */
    public function addConnection(string $node): void
    {
        Cache::increment("lb_connections_{$node}");
        Log::info("Request routed to {$node}");
    }

    /**
     * Remove a connection from a node when request finishes
     */
    public function removeConnection(string $node): void
    {
        $connections = Cache::get("lb_connections_{$node}", 0);
        if ($connections > 0) {
            Cache::decrement("lb_connections_{$node}");
        }
    }
}
