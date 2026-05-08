<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Citizen;
use App\Http\Controllers\Api\Driver;
use App\Http\Controllers\Api\Admin;
use Illuminate\Support\Facades\Route;

// ─── Auth ───────────────────────────────────────────────────────────────────
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // ─── Citizen Routes ─────────────────────────────────────────────────────
    Route::middleware('role:citizen,admin')->prefix('citizen')->group(function () {
        Route::get('/pickups',                    [Citizen\PickupController::class, 'index']);
        Route::post('/pickups',                   [Citizen\PickupController::class, 'store']);
        Route::get('/pickups/history',            [Citizen\PickupController::class, 'history']);
        Route::get('/pickups/{pickup}',           [Citizen\PickupController::class, 'show']);
        Route::post('/pickups/{pickup}/cancel',   [Citizen\PickupController::class, 'cancel']);
        Route::post('/pickups/{pickup}/reschedule',[Citizen\PickupController::class, 'reschedule']);
        Route::post('/pickups/{pickup}/rate',     [Citizen\PickupController::class, 'rate']);

        Route::get('/complaints',           [Citizen\ComplaintController::class, 'index']);
        Route::post('/complaints',          [Citizen\ComplaintController::class, 'store']);
        Route::get('/complaints/{complaint}',[Citizen\ComplaintController::class, 'show']);

        Route::get('/tracking/{pickup}/location', [Citizen\TrackingController::class, 'driverLocation']);
        Route::get('/tracking/{pickup}/eta',      [Citizen\TrackingController::class, 'pickupEta']);

        Route::get('/stats',        [Citizen\StatsController::class, 'index']);
        Route::get('/stats/points', [Citizen\StatsController::class, 'points']);
    });

    // ─── Driver Routes ───────────────────────────────────────────────────────
    Route::middleware('role:driver,admin')->prefix('driver')->group(function () {
        Route::get('/route',      [Driver\RouteController::class, 'myRoute']);
        Route::get('/routes',     [Driver\RouteController::class, 'allRoutes']);

        Route::get('/pickups',                         [Driver\PickupController::class, 'index']);
        Route::post('/pickups/{pickup}/status',        [Driver\PickupController::class, 'updateStatus']);
        Route::post('/pickups/{pickup}/incident',      [Driver\PickupController::class, 'reportIncident']);

        Route::post('/location',           [Driver\LocationController::class, 'update']);
        Route::get('/location/{driverId}', [Driver\LocationController::class, 'current']);

        Route::get('/stats', [Driver\StatsController::class, 'index']);
    });

    // ─── Admin Routes ────────────────────────────────────────────────────────
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        // Users
        Route::get('/users',                    [Admin\UserController::class, 'index']);
        Route::post('/users',                   [Admin\UserController::class, 'store']);
        Route::get('/users/{user}',             [Admin\UserController::class, 'show']);
        Route::patch('/users/{user}',           [Admin\UserController::class, 'update']);
        Route::delete('/users/{user}',          [Admin\UserController::class, 'destroy']);
        Route::post('/users/{user}/toggle',     [Admin\UserController::class, 'toggleActive']);

        // Bins + Zones
        Route::apiResource('/bins', Admin\BinController::class);
        Route::get('/zones',        [Admin\BinController::class, 'zones']);
        Route::post('/zones',       [Admin\BinController::class, 'createZone']);

        // Routes
        Route::get('/routes',                          [Admin\RouteController::class, 'index']);
        Route::get('/routes/{route}',                  [Admin\RouteController::class, 'show']);
        Route::post('/routes/optimize',                [Admin\RouteController::class, 'triggerOptimization']);
        Route::post('/routes/{route}/recompute',       [Admin\RouteController::class, 'forceRecompute']);

        // Predictions
        Route::get('/predictions',              [Admin\PredictionController::class, 'index']);
        Route::get('/predictions/compare',      [Admin\PredictionController::class, 'compare']);
        Route::get('/predictions/high-load',    [Admin\PredictionController::class, 'highLoadZones']);
        Route::post('/predictions/generate',    [Admin\PredictionController::class, 'triggerGeneration']);

        // Analytics
        Route::get('/analytics',                       [Admin\AnalyticsController::class, 'dashboard']);
        Route::get('/analytics/waste-by-day',          [Admin\AnalyticsController::class, 'wasteByDay']);
        Route::get('/analytics/waste-by-type',         [Admin\AnalyticsController::class, 'wasteByType']);
        Route::get('/analytics/missed-by-area',        [Admin\AnalyticsController::class, 'missedPickupsByArea']);
        Route::get('/analytics/complaint-trends',      [Admin\AnalyticsController::class, 'complaintTrends']);

        // Complaints
        Route::get('/complaints',                          [Admin\ComplaintController::class, 'index']);
        Route::get('/complaints/sla',                      [Admin\ComplaintController::class, 'slaReport']);
        Route::get('/complaints/{complaint}',              [Admin\ComplaintController::class, 'show']);
        Route::patch('/complaints/{complaint}/status',     [Admin\ComplaintController::class, 'updateStatus']);

        // Load Balancer
        Route::get('/lb/status',                   [Admin\LoadBalancerController::class, 'status']);
        Route::post('/lb/algorithm',               [Admin\LoadBalancerController::class, 'switchAlgorithm']);
        Route::post('/lb/simulate-failure',        [Admin\LoadBalancerController::class, 'simulateFailure']);
        Route::post('/lb/simulate-spike',          [Admin\LoadBalancerController::class, 'simulateTrafficSpike']);

        // System
        Route::get('/system/status',      [Admin\SystemController::class, 'status']);
        Route::get('/system/failed-jobs', [Admin\SystemController::class, 'failedJobs']);
    });
});
