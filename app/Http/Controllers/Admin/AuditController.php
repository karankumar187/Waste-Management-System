<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request)
    {
        $logs = AuditLog::with('user')->latest()->paginate(50);
        return response()->json($logs);
    }

    public function show(AuditLog $log)
    {
        return response()->json($log->load('user'));
    }
}
