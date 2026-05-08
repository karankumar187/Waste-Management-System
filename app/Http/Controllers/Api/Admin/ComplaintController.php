<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Events\ComplaintStatusChanged;
use App\Models\Complaint;
use Illuminate\Http\Request;

class ComplaintController extends Controller
{
    public function index(Request $request)
    {
        $complaints = Complaint::with('citizen')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->orderByDesc('created_at')
            ->paginate(20);
        return response()->json($complaints);
    }

    public function show(Complaint $complaint)
    {
        return response()->json($complaint->load('citizen'));
    }

    public function updateStatus(Request $request, Complaint $complaint)
    {
        $data = $request->validate([
            'status' => 'required|in:open,in-progress,resolved',
        ]);
        $complaint->update($data);
        event(new ComplaintStatusChanged($complaint));
        return response()->json($complaint);
    }

    public function slaReport()
    {
        $open   = Complaint::where('status', 'open')->selectRaw('avg(JULIANDAY("now") - JULIANDAY(created_at)) as avg_days')->value('avg_days');
        $inProg = Complaint::where('status', 'in-progress')->count();
        $resolved = Complaint::where('status', 'resolved')->count();
        return response()->json([
            'avg_open_days_unresolved' => round($open, 1),
            'in_progress_count'        => $inProg,
            'resolved_count'           => $resolved,
        ]);
    }
}
