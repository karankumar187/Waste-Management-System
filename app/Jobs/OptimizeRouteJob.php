<?php

namespace App\Jobs;

use App\Models\User;
use App\Services\RouteOptimization\RouteOptimizationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class OptimizeRouteJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected User $driver;
    protected array $binIds;

    /**
     * Create a new job instance.
     */
    public function __construct(User $driver, array $binIds)
    {
        $this->driver = $driver;
        $this->binIds = $binIds;
    }

    /**
     * Execute the job.
     */
    public function handle(RouteOptimizationService $routeOptimizationService): void
    {
        $routeOptimizationService->optimizeDriverRoute($this->driver, $this->binIds);
    }
}
