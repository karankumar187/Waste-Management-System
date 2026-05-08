<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bin;
use App\Models\ServiceZone;
use Illuminate\Http\Request;

class BinController extends Controller
{
    public function index()
    {
        return response()->json(Bin::with('wasteRecords')->orderByDesc('fill_level')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'location_name' => 'required|string|max:255',
            'latitude'      => 'required|numeric',
            'longitude'     => 'required|numeric',
            'capacity'      => 'required|integer|min:1',
            'fill_level'    => 'integer|min:0|max:100',
            'status'        => 'in:active,inactive,maintenance',
        ]);
        return response()->json(Bin::create($data), 201);
    }

    public function show(Bin $bin)
    {
        return response()->json($bin->load(['pickups', 'wasteRecords']));
    }

    public function update(Request $request, Bin $bin)
    {
        $data = $request->validate([
            'location_name' => 'sometimes|string',
            'latitude'      => 'sometimes|numeric',
            'longitude'     => 'sometimes|numeric',
            'capacity'      => 'sometimes|integer|min:1',
            'fill_level'    => 'sometimes|integer|min:0|max:100',
            'status'        => 'sometimes|in:active,inactive,maintenance',
        ]);
        $bin->update($data);
        return response()->json($bin);
    }

    public function destroy(Bin $bin)
    {
        $bin->delete();
        return response()->json(['message' => 'Bin deleted.']);
    }

    // Service Zones
    public function zones()
    {
        return response()->json(ServiceZone::with('assignedDriver')->get());
    }

    public function createZone(Request $request)
    {
        $data = $request->validate([
            'name'               => 'required|string',
            'description'        => 'nullable|string',
            'boundary'           => 'nullable|array',
            'assigned_driver_id' => 'nullable|exists:users,id',
        ]);
        return response()->json(ServiceZone::create($data), 201);
    }
}
