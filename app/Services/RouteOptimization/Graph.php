<?php

namespace App\Services\RouteOptimization;

class Graph
{
    protected array $nodes = [];

    /**
     * Add a node to the graph
     */
    public function addNode(string $node): void
    {
        if (!isset($this->nodes[$node])) {
            $this->nodes[$node] = [];
        }
    }

    /**
     * Add an edge (distance/time weight) between two nodes
     */
    public function addEdge(string $from, string $to, float $weight): void
    {
        $this->addNode($from);
        $this->addNode($to);
        
        $this->nodes[$from][$to] = $weight;
        // Assuming undirected graph for roads (can be made directed if needed)
        $this->nodes[$to][$from] = $weight; 
    }

    public function getNodes(): array
    {
        return $this->nodes;
    }
}
