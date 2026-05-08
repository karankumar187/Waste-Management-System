<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;

class SystemController extends Controller
{
    public function status()
    {
        $failedJobs = DB::table('failed_jobs')->count();
        $pendingJobs = DB::table('jobs')->count();

        // Cache stats via Redis
        $cacheInfo = [];
        try {
            $redis = Cache::store('redis')->getRedis();
            $info  = $redis->info('stats');
            $cacheInfo = [
                'keyspace_hits'   => $info['keyspace_hits'] ?? 'N/A',
                'keyspace_misses' => $info['keyspace_misses'] ?? 'N/A',
                'connected_clients' => $redis->info('clients')['connected_clients'] ?? 'N/A',
            ];
        } catch (\Exception $e) {
            $cacheInfo = ['error' => 'Redis not connected (running in DB queue mode)'];
        }

        return response()->json([
            'pending_jobs'  => $pendingJobs,
            'failed_jobs'   => $failedJobs,
            'cache_info'    => $cacheInfo,
            'php_version'   => PHP_VERSION,
            'laravel_version' => app()->version(),
        ]);
    }

    public function failedJobs()
    {
        $jobs = DB::table('failed_jobs')->orderByDesc('failed_at')->take(20)->get();
        return response()->json($jobs);
    }

    public function retryJob(Request $request)
    {
        $uuid = $request->validate(['uuid' => 'required|string'])['uuid'];
        \Artisan::call('queue:retry', ['id' => [$uuid]]);
        return response()->json(['message' => 'Job queued for retry.']);
    }
}
