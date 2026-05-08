<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BroadcastNotification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index()
    {
        $notifications = BroadcastNotification::with('sender')->latest()->paginate(20);
        return response()->json($notifications);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'message' => 'required|string',
            'severity' => 'required|in:info,warning,critical',
            'target_audience' => 'required|in:all,citizens,drivers,admins',
        ]);

        $notification = BroadcastNotification::create([
            'message' => $data['message'],
            'severity' => $data['severity'],
            'target_audience' => $data['target_audience'],
            'sent_by' => $request->user()->id,
        ]);

        // Here we would normally dispatch a Job or Event to push the notification 
        // via WebSockets/Email/SMS to the users.

        return response()->json($notification, 201);
    }
}
