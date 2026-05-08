<?php
namespace App\Http\Controllers\Api\Citizen;

use App\Http\Controllers\Controller;
use App\Events\ComplaintRaised;
use App\Models\Complaint;
use Illuminate\Http\Request;

class ComplaintController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Complaint::where('citizen_id', $request->user()->id)->orderByDesc('created_at')->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'image'       => 'nullable|image|max:2048',
            'latitude'    => 'nullable|numeric',
            'longitude'   => 'nullable|numeric',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('complaint-images', 'public');
        }

        $complaint = Complaint::create([
            'citizen_id'  => $request->user()->id,
            'title'       => $data['title'],
            'description' => $data['description'],
            'status'      => 'open',
            'image_path'  => $imagePath ?? null,
            'latitude'    => $data['latitude'] ?? null,
            'longitude'   => $data['longitude'] ?? null,
        ]);

        event(new ComplaintRaised($complaint));

        return response()->json($complaint, 201);
    }

    public function show(Request $request, Complaint $complaint)
    {
        abort_if($complaint->citizen_id !== $request->user()->id, 403);
        return response()->json($complaint);
    }
}
