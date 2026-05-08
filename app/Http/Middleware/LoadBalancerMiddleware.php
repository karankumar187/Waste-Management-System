<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Services\LoadBalancer\LoadBalancerService;

class LoadBalancerMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $lbService = new LoadBalancerService();
        $algorithm = env('LB_ALGORITHM', 'round_robin');
        
        // Determine target node
        $node = $lbService->routeRequest($algorithm);
        
        // Add connection
        $lbService->addConnection($node);
        
        // Add header to request to identify which server handled it
        $request->headers->set('X-Simulated-Server', $node);

        $response = $next($request);
        
        // Add response header
        $response->headers->set('X-Simulated-Server', $node);
        
        // Remove connection after request
        $lbService->removeConnection($node);

        return $response;
    }
}
