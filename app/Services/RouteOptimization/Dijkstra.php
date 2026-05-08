<?php

namespace App\Services\RouteOptimization;

class Dijkstra
{
    protected Graph $graph;

    public function __construct(Graph $graph)
    {
        $this->graph = $graph;
    }

    /**
     * Calculate the shortest path from a start node to all other nodes.
     * Returns the full path sequence if target is specified.
     */
    public function shortestPath(string $source, string $target = null): array
    {
        $distances = [];
        $previous = [];
        $queue = new \SplPriorityQueue();
        
        $queue->setExtractFlags(\SplPriorityQueue::EXTR_BOTH);
        
        $nodes = $this->graph->getNodes();
        
        foreach ($nodes as $node => $edges) {
            $distances[$node] = INF;
            $previous[$node] = null;
        }

        $distances[$source] = 0;
        // Priority Queue in PHP is max-heap by default, so we insert negative weights for min-heap behavior
        $queue->insert($source, 0);

        while (!$queue->isEmpty()) {
            $extracted = $queue->extract();
            $currentNode = $extracted['data'];
            
            // If we reached the target, we can stop early
            if ($target !== null && $currentNode === $target) {
                break;
            }

            if (!isset($nodes[$currentNode])) continue;

            foreach ($nodes[$currentNode] as $neighbor => $weight) {
                $alt = $distances[$currentNode] + $weight;
                
                if ($alt < $distances[$neighbor]) {
                    $distances[$neighbor] = $alt;
                    $previous[$neighbor] = $currentNode;
                    $queue->insert($neighbor, -$alt);
                }
            }
        }

        if ($target) {
            $path = [];
            $current = $target;
            while ($current !== null) {
                array_unshift($path, $current);
                $current = $previous[$current];
            }
            return [
                'distance' => $distances[$target],
                'path' => $path
            ];
        }

        return [
            'distances' => $distances,
            'previous' => $previous
        ];
    }
}
