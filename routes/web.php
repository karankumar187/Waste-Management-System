<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

if (!function_exists('awardCitizenPoints')) {
    function awardCitizenPoints($pickup) {
        if (!$pickup->citizen_id) return;
        
        $citizen = \App\Models\User::find($pickup->citizen_id);
        if (!$citizen || $citizen->role !== 'citizen') return;
        
        $reason = "Pickup #{$pickup->id} Completed";
        if (\App\Models\UserPoint::where('user_id', $citizen->id)->where('reason', $reason)->exists()) {
            return;
        }
        
        $basePoints = 10;
        $weightPoints = floor($pickup->weight_kg);
        $typeBonus = 0;
        
        $wasteType = strtolower($pickup->waste_type);
        if ($wasteType === 'recyclable') $typeBonus = 5;
        if ($wasteType === 'organic') $typeBonus = 3;
        
        $totalPoints = $basePoints + $weightPoints + $typeBonus;
        
        \App\Models\UserPoint::create([
            'user_id' => $citizen->id,
            'points' => $totalPoints,
            'reason' => $reason
        ]);
    }
}

if (!function_exists('haversineDistance')) {
    function haversineDistance($lat1, $lng1, $lat2, $lng2) {
        $R = 6371; // Earth radius in km
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat/2) * sin($dLat/2)
           + cos(deg2rad($lat1)) * cos(deg2rad($lat2))
           * sin($dLng/2) * sin($dLng/2);
        $c = 2 * atan2(sqrt($a), sqrt(1-$a));
        return round($R * $c, 2); // km, 2 decimal places
    }
}

if (!function_exists('calculateDriverPayout')) {
    function calculateDriverPayout($weightKg, $distanceKm) {
        $base     = 50;          // ₹50 base
        $perKg    = 2 * $weightKg;   // ₹2 per kg
        $perKm    = 5 * $distanceKm; // ₹5 per km
        return round($base + $perKg + $perKm, 2);
    }
}
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();
    $role = $user->role;
    
    if ($role === 'admin') {
        $activeBins = \App\Models\Bin::count() ?? 0;
        $wasteCollected = \App\Models\Pickup::where('status', 'completed')->sum('weight_kg') ?? 0;
        $garbageInBins  = \App\Models\Bin::sum('fill_level') ?? 0; // Total kg currently sitting in all bins
        $openComplaints = \App\Models\Complaint::where('status', 'open')->count();
        $bins = \App\Models\Bin::all();
        $recentPickups = \App\Models\Pickup::with(['bin', 'driver'])->latest()->take(5)->get();
        $pendingPickups = \App\Models\Pickup::with(['citizen', 'bin'])->where('status', 'pending')->latest()->get();
        
        return Inertia::render('Admin/Dashboard', [
            'activeBins'     => $activeBins,
            'wasteCollected' => $wasteCollected,
            'garbageInBins'  => $garbageInBins,
            'openComplaints' => $openComplaints,
            'bins'           => $bins,
            'recentPickups'  => $recentPickups,
            'pendingPickups' => $pendingPickups,
        ]);
    }
    if ($role === 'driver') {
        // Get waste plant location for distance calculation
        $wastePlantConfig = \App\Models\SystemConfiguration::where('key', 'waste_plant_location')->first();
        $plantCoords = $wastePlantConfig ? json_decode($wastePlantConfig->value, true) : ['lat' => 31.3, 'lng' => 75.6];
        $plantLat = $plantCoords['lat'];
        $plantLng = $plantCoords['lng'];

        // Show all bins at ≥90% capacity that don't already have a driver en-route
        $emergencyBins = \App\Models\Bin::whereRaw('fill_level >= capacity * 0.9')
            ->where('status', 'active')
            ->whereDoesntHave('pickups', function($q) {
                $q->whereNotNull('driver_id')
                  ->whereIn('status', ['scheduled', 'reached', 'collected']);
            })
            ->get()
            ->map(function ($bin) use ($plantLat, $plantLng) {
                $distanceKm = haversineDistance($bin->latitude, $bin->longitude, $plantLat, $plantLng);
                $estimatedPayout = calculateDriverPayout($bin->fill_level, $distanceKm);
                $bin->distance_to_plant = $distanceKm;
                $bin->estimated_payout  = $estimatedPayout;
                return $bin;
            });

        // Earnings stats
        $totalEarnings = \App\Models\DriverEarning::where('driver_id', $user->id)->sum('amount');
        $todayEarnings = \App\Models\DriverEarning::where('driver_id', $user->id)
            ->whereDate('created_at', today())->sum('amount');
        $todayCompletedCount = \App\Models\Pickup::where('driver_id', $user->id)
            ->where('status', 'completed')
            ->whereDate('updated_at', today())->count();

        $earningsHistory = \App\Models\DriverEarning::where('driver_id', $user->id)->latest()->get();
        $allCompletedPickups = \App\Models\Pickup::with('bin')
            ->where('driver_id', $user->id)
            ->where('status', 'completed')
            ->latest()
            ->get();

        return Inertia::render('Driver/Dashboard', [
            'emergencyPickups'    => $emergencyBins,
            'activePickup'        => \App\Models\Pickup::with('bin')
                ->where('driver_id', $user->id)
                ->whereIn('status', ['scheduled', 'accepted', 'reached', 'collected'])
                ->first(),
            'completedCount'      => $allCompletedPickups->count(),
            'recentPickups'       => $allCompletedPickups,
            'totalEarnings'       => round($totalEarnings, 2),
            'todayEarnings'       => round($todayEarnings, 2),
            'todayCompletedCount' => $todayCompletedCount,
            'earningsHistory'     => $earningsHistory,
        ]);
    }
    
    // Citizen Dashboard Data
    $totalPoints = \App\Models\UserPoint::where('user_id', $user->id)->sum('points');
    $allCitizenPickups = \App\Models\Pickup::with(['bin', 'driver'])->where('citizen_id', $user->id)->latest()->get();
    $completedPickups = $allCitizenPickups->where('status', 'completed')->count();
    $pointsHistory = \App\Models\UserPoint::where('user_id', $user->id)->latest()->get();
    
    return Inertia::render('Citizen/Dashboard', [
        'totalPoints'      => $totalPoints,
        'completedPickups' => $completedPickups,
        'recentPickups'    => $allCitizenPickups->values(),
        'pointsHistory'    => $pointsHistory
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::get('/admin/load-balancer', function () {
        return Inertia::render('Admin/LoadBalancer');
    })->name('admin.load-balancer');
    
    Route::get('/admin/fleet-monitor', function () {
        return Inertia::render('Admin/FleetMonitor');
    })->name('admin.fleet-monitor');

    Route::get('/admin/users', function () {
        return Inertia::render('Admin/Users', [
            'users' => \App\Models\User::latest()->get()
        ]);
    })->name('admin.users');

    Route::post('/admin/users', function (\Illuminate\Http\Request $request) {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,driver,citizen',
        ]);
        
        \App\Models\User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => \Illuminate\Support\Facades\Hash::make($data['password']),
            'role' => $data['role'],
            'email_verified_at' => now(),
        ]);
        
        return redirect()->route('admin.users')->with('success', 'User created successfully.');
    })->name('admin.store-user');

    Route::post('/admin/routes/recompute', function () {
        return redirect()->route('dashboard')->with('success', 'Route recomputation triggered across all zones.');
    })->name('admin.recompute-routes');

    Route::get('/admin/bins', function () {
        return Inertia::render('Admin/Bins', [
            'bins' => \App\Models\Bin::latest()->get()
        ]);
    })->name('admin.bins');

    Route::post('/admin/bins', function (\Illuminate\Http\Request $request) {
        $data = $request->validate([
            'location_name' => 'required|string|max:255',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        \App\Models\Bin::create([
            'location_name' => $data['location_name'],
            'latitude' => $data['latitude'],
            'longitude' => $data['longitude'],
            'capacity' => 100,
            'fill_level' => 0,
            'status' => 'active',
        ]);

        return redirect()->route('admin.bins')->with('success', 'Bin created successfully.');
    })->name('admin.store-bin');

    Route::put('/admin/bins/{bin}', function (\App\Models\Bin $bin, \Illuminate\Http\Request $request) {
        $data = $request->validate([
            'location_name' => 'required|string|max:255',
            'capacity'      => 'required|numeric|min:1',
            'status'        => 'required|in:active,inactive,maintenance',
        ]);
        $bin->update($data);

        // Check if bin has crossed 90% threshold — create emergency broadcast if so
        $bin->refresh();
        $threshold = $bin->capacity * 0.9;
        if ($bin->fill_level >= $threshold) {
            // Only create if no open emergency exists for this bin
            $alreadyAlerted = \App\Models\Pickup::where('bin_id', $bin->id)
                ->whereIn('status', ['pending', 'scheduled', 'accepted', 'reached', 'collected'])
                ->exists();
            if (!$alreadyAlerted) {
                \App\Models\BroadcastNotification::create([
                    'title'   => 'Bin Near Capacity!',
                    'message' => "Bin '{$bin->location_name}' is at " . round(($bin->fill_level / $bin->capacity) * 100) . "% capacity. Collection required soon.",
                    'type'    => 'emergency',
                ]);
            }
        }

        return redirect()->back()->with('success', 'Bin updated successfully.');
    })->name('admin.update-bin');

    Route::get('/admin/pickups', function () {
        return Inertia::render('Admin/Pickups', [
            'pickups' => \App\Models\Pickup::with(['citizen', 'bin', 'driver'])->latest()->get()
        ]);
    })->name('admin.pickups');

    Route::post('/admin/pickups/{pickup}/schedule', function (\App\Models\Pickup $pickup, \Illuminate\Http\Request $request) {
        $data = $request->validate([
            'scheduled_at' => 'nullable|date',
            'status' => 'required|in:pending,scheduled,accepted,completed,rejected',
            'driver_id' => 'nullable|exists:users,id',
        ]);
        
        $pickup->update([
            'scheduled_at' => $data['scheduled_at'] ?? $pickup->scheduled_at,
            'status' => $data['status'],
            'is_scheduled' => isset($data['scheduled_at']) || $pickup->is_scheduled,
        ]);

        // When admin accepts, update bin fill_level and check for 90%+ overflow
        if ($data['status'] === 'accepted') {
            $bin = $pickup->bin;
            $bin->fill_level += $pickup->weight_kg;
            $bin->save();

            if ($bin->fill_level >= $bin->capacity * 0.9) {
                \App\Models\BroadcastNotification::create([
                    'title'   => $bin->fill_level >= $bin->capacity ? 'Bin Overflow!' : 'Bin Near Capacity!',
                    'message' => "Bin '{$bin->location_name}' is at " . round(($bin->fill_level / $bin->capacity) * 100) . "% capacity. Immediate collection required.",
                    'type'    => 'emergency',
                ]);
            }
        }
        if ($data['status'] === 'completed') {
            awardCitizenPoints($pickup);
        }
        
        return redirect()->back()->with('success', 'Pickup updated successfully.');
    })->name('admin.schedule-pickup');


    Route::get('/admin/predictions', function () {
        $bins = \App\Models\Bin::withCount('pickups')->get();
        return Inertia::render('Admin/Predictions', [
            'bins' => $bins
        ]);
    })->name('admin.predictions');

    Route::post('/admin/predictions/generate', function (\Illuminate\Http\Request $request) {
        // 1. Gather live bin data
        $bins = \App\Models\Bin::all()->map(function ($bin) {
            $fillRate = $bin->capacity > 0 ? round(($bin->fill_level / $bin->capacity) * 100) : 0;
            return [
                'zone' => $bin->location_name,
                'fill_level_kg' => $bin->fill_level,
                'capacity_kg' => $bin->capacity,
                'utilization_percent' => $fillRate,
                'status' => $bin->status,
            ];
        });

        // 2. Prepare the prompt for Groq
        $systemPrompt = "You are an AI logistics assistant for a smart waste management platform. Analyze the provided current state of waste bins across various zones. Predict the upcoming waste spikes and recommend an action for each zone. Return ONLY a valid JSON array where each element has: 'zone' (string), 'current_fill_rate' (string, e.g., '45% / day' or just the raw percentage if you don't know the daily rate), 'predicted_spike' (string, e.g., '+12% (Weekend)'), and 'action_recommended' (string, e.g., 'Deploy +1 Truck' or 'Maintain Schedule'). Do NOT include markdown code blocks (like ```json), just return the raw JSON array.";
        $userPrompt = "Here is the current active bin data:\n" . json_encode($bins);

        try {
            // 3. Call Groq API
            $response = \Illuminate\Support\Facades\Http::withHeaders([
                'Authorization' => 'Bearer ' . env('GROQ_API_KEY'),
                'Content-Type'  => 'application/json',
            ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => 'llama-3.1-8b-instant',
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt],
                ],
                'temperature' => 0.4,
            ]);

            if ($response->failed()) {
                return response()->json(['error' => 'Failed to connect to Groq AI. Please check your API key.'], 500);
            }

            $aiContent = $response->json('choices.0.message.content');
            
            // Clean the output in case the model ignored instructions and wrapped in markdown
            $aiContent = trim($aiContent);
            if (str_starts_with($aiContent, '```json')) {
                $aiContent = substr($aiContent, 7);
            }
            if (str_ends_with($aiContent, '```')) {
                $aiContent = substr($aiContent, 0, -3);
            }
            $aiContent = trim($aiContent);

            $predictions = json_decode($aiContent, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                return response()->json(['error' => 'AI returned invalid JSON: ' . json_last_error_msg()], 500);
            }

            return response()->json(['predictions' => $predictions]);

        } catch (\Exception $e) {
            return response()->json(['error' => 'An error occurred: ' . $e->getMessage()], 500);
        }
    })->name('admin.predictions.generate');

    Route::get('/admin/analytics', function () {
        return Inertia::render('Admin/Analytics');
    })->name('admin.analytics');

    Route::get('/admin/notifications', function () {
        return Inertia::render('Admin/Notifications', [
            'notifications' => \App\Models\BroadcastNotification::latest()->get()
        ]);
    })->name('admin.notifications');

    Route::get('/admin/configuration', function () {
        return Inertia::render('Admin/Configuration', [
            'configs' => \App\Models\SystemConfiguration::all()
        ]);
    })->name('admin.configuration');

    Route::post('/admin/configuration', function (\Illuminate\Http\Request $request) {
        $data = $request->validate([
            'waste_plant_lat' => 'required|numeric',
            'waste_plant_lng' => 'required|numeric',
        ]);
        
        \App\Models\SystemConfiguration::updateOrCreate(
            ['key' => 'waste_plant_location'],
            ['value' => json_encode(['lat' => $data['waste_plant_lat'], 'lng' => $data['waste_plant_lng']]), 'type' => 'json']
        );
        
        return redirect()->back()->with('success', 'Configuration updated successfully.');
    })->name('admin.store-configuration');

    Route::get('/admin/complaints', function () {
        return Inertia::render('Admin/Complaints', [
            'complaints' => \App\Models\Complaint::with('citizen')->latest()->get()
        ]);
    })->name('admin.complaints');

    Route::post('/admin/complaints/{complaint}/resolve', function (\App\Models\Complaint $complaint, \Illuminate\Http\Request $request) {
        $data = $request->validate([
            'admin_note' => 'nullable|string'
        ]);
        $complaint->update([
            'status' => 'resolved',
            'admin_note' => $data['admin_note'] ?? null
        ]);
        return redirect()->back()->with('success', 'Complaint resolved successfully.');
    })->name('admin.resolve-complaint');

    Route::get('/admin/audit-logs', function () {
        return Inertia::render('Admin/AuditLogs', [
            'logs' => \App\Models\AuditLog::with('user')->latest()->take(50)->get()
        ]);
    })->name('admin.audit-logs');

    Route::get('/admin/integrations', function () {
        return Inertia::render('Admin/Integrations');
    })->name('admin.integrations');

    Route::get('/admin/system', function () {
        return Inertia::render('Admin/System');
    })->name('admin.system');
});

Route::middleware('auth')->group(function () {
    // Citizen Subpages
    Route::get('/citizen/request-pickup', function () {
        return Inertia::render('Citizen/PickupRequest', [
            'bins' => \App\Models\Bin::all()
        ]);
    })->name('citizen.request-pickup');
    
    Route::post('/citizen/request-pickup', function (\Illuminate\Http\Request $request) {
        $data = $request->validate([
            'bin_id'       => 'required|exists:bins,id',
            'weight_kg'    => 'required|numeric|min:0.1',
            'waste_type'   => 'required|in:dry,wet,hazardous',
            'scheduled_at' => 'nullable|date',
            'notes'        => 'nullable|string|max:500',
        ]);

        // Check if the weight fits within the bin's remaining capacity
        $bin = \App\Models\Bin::find($data['bin_id']);
        $remaining = $bin->capacity - $bin->fill_level;
        if ($data['weight_kg'] > $remaining) {
            return redirect()->back()->withErrors([
                'weight_kg' => "Your {$data['weight_kg']}kg exceeds this bin's available capacity of {$remaining}kg. Please choose another bin or reduce the weight."
            ])->withInput();
        }
        
        $pickup = \App\Models\Pickup::create([
            'bin_id'       => $data['bin_id'],
            'citizen_id'   => $request->user()->id,
            'waste_type'   => $data['waste_type'],
            'weight_kg'    => $data['weight_kg'],
            'is_scheduled' => !empty($data['scheduled_at']),
            'scheduled_at' => $data['scheduled_at'] ?? null,
            'notes'        => $data['notes'] ?? null,
            'status'       => 'pending',
        ]);

        // Bin fill_level is NOT updated here.
        // It only updates when admin accepts the request.

        event(new \App\Events\PickupScheduled($pickup));
        
        return redirect()->route('dashboard')->with('success', 'Pickup requested successfully.');
    })->name('citizen.store-pickup');
    
    Route::get('/citizen/complaints', function () {
        return Inertia::render('Citizen/Complaints', [
            'complaints' => \App\Models\Complaint::where('citizen_id', auth()->id())->latest()->get()
        ]);
    })->name('citizen.complaints');

    Route::get('/citizen/complaints/raise', function () {
        return Inertia::render('Citizen/RaiseComplaint', [
            'pickups' => \App\Models\Pickup::where('citizen_id', auth()->id())->with('bin')->latest()->take(10)->get()
        ]);
    })->name('citizen.raise-complaint');

    Route::post('/citizen/complaints', function (\Illuminate\Http\Request $request) {
        $data = $request->validate([
            'pickup_id'   => 'nullable|exists:pickups,id',
            'subject'     => 'required|string|max:255',
            'description' => 'required|string',
        ]);
        
        \App\Models\Complaint::create([
            'citizen_id'  => $request->user()->id,
            'pickup_id'   => $data['pickup_id'] ?? null,
            'title'       => $data['subject'],
            'description' => $data['description'],
            'status'      => 'open',
        ]);
        
        return redirect()->route('citizen.complaints')->with('success', 'Complaint raised successfully.');
    })->name('citizen.store-complaint');

    // Driver Subpages
    Route::post('/driver/pickups/{pickup}/accept', function (\App\Models\Pickup $pickup, \Illuminate\Http\Request $request) {
        if ($pickup->driver_id) {
            return redirect()->back()->withErrors(['error' => 'Pickup already claimed.']);
        }
        $driverId = $request->user()->id;
        
        // Claim this pickup and all other unassigned pickups for this bin
        \App\Models\Pickup::where('bin_id', $pickup->bin_id)
            ->whereNull('driver_id')
            ->whereIn('status', ['pending', 'accepted', 'scheduled'])
            ->update([
                'driver_id' => $driverId,
                'status' => 'scheduled'
            ]);
            
        // Make sure the primary pickup is also updated (in case it wasn't caught by the query)
        $pickup->update([
            'driver_id' => $driverId,
            'status' => 'scheduled'
        ]);
        
        return redirect()->route('driver.route');
    })->name('driver.accept-pickup');

    // Accept directly from an overflowing bin (claims existing pickup or creates one)
    Route::post('/driver/bins/{bin}/accept', function (\App\Models\Bin $bin, \Illuminate\Http\Request $request) {
        $driver = $request->user();

        // If a driver already has this bin in progress, block
        $claimed = \App\Models\Pickup::where('bin_id', $bin->id)
            ->whereNotNull('driver_id')
            ->whereIn('status', ['scheduled', 'reached', 'collected'])
            ->first();
        if ($claimed) {
            return redirect()->back()->withErrors(['error' => 'Another driver already claimed this bin.']);
        }

        // Claim ALL existing unassigned pickups for this bin
        $updatedCount = \App\Models\Pickup::where('bin_id', $bin->id)
            ->whereNull('driver_id')
            ->whereIn('status', ['pending', 'accepted', 'scheduled'])
            ->update(['driver_id' => $driver->id, 'status' => 'scheduled']);

        if ($updatedCount === 0) {
            // No pickup exists — auto-create an emergency one
            \App\Models\Pickup::create([
                'bin_id'       => $bin->id,
                'driver_id'    => $driver->id,
                'citizen_id'   => $driver->id,
                'waste_type'   => 'mixed',
                'weight_kg'    => $bin->fill_level,
                'status'       => 'scheduled',
                'is_scheduled' => true,
                'notes'        => 'Auto-created emergency pickup by driver.',
            ]);
        }

        return redirect()->route('driver.route');
    })->name('driver.accept-bin');

    Route::post('/driver/pickups/{pickup}/reached', function (\App\Models\Pickup $pickup) {
        // Update all pickups for this bin assigned to this driver
        \App\Models\Pickup::where('bin_id', $pickup->bin_id)
            ->where('driver_id', $pickup->driver_id)
            ->whereIn('status', ['scheduled', 'accepted'])
            ->update(['status' => 'reached']);
            
        $pickup->update(['status' => 'reached']);
        return redirect()->route('driver.route');
    })->name('driver.reached-pickup');

    Route::post('/driver/pickups/{pickup}/collected', function (\App\Models\Pickup $pickup) {
        // Driver has physically collected the garbage — reset bin immediately so citizens can use it
        $bin = $pickup->bin;
        if ($bin) {
            $bin->fill_level = 0;
            $bin->save();
        }
        
        \App\Models\Pickup::where('bin_id', $pickup->bin_id)
            ->where('driver_id', $pickup->driver_id)
            ->whereIn('status', ['scheduled', 'accepted', 'reached'])
            ->update(['status' => 'collected']);
            
        $pickup->update(['status' => 'collected']);
        return redirect()->route('driver.route');
    })->name('driver.collected-pickup');

    Route::post('/driver/pickups/{pickup}/complete', function (\App\Models\Pickup $pickup) {
        $driver = auth()->user();
        $bin    = $pickup->bin;

        // Reset bin fill level
        if ($bin) {
            $bin->fill_level = 0;
            $bin->save();
        }

        // Complete ALL active/pending pickups for this bin
        $pickupsToComplete = \App\Models\Pickup::where('bin_id', $pickup->bin_id)
            ->whereIn('status', ['pending', 'accepted', 'scheduled', 'reached', 'collected'])
            ->get();

        foreach ($pickupsToComplete as $p) {
            $p->update([
                'status'    => 'completed',
                'driver_id' => $pickup->driver_id
            ]);
            awardCitizenPoints($p);
        }

        $pickup->update(['status' => 'completed']);
        awardCitizenPoints($pickup);

        // --- Driver Earnings ---
        $wastePlantConfig = \App\Models\SystemConfiguration::where('key', 'waste_plant_location')->first();
        $plantCoords = $wastePlantConfig ? json_decode($wastePlantConfig->value, true) : ['lat' => 31.3, 'lng' => 75.6];

        $distanceKm = $bin
            ? haversineDistance($bin->latitude, $bin->longitude, $plantCoords['lat'], $plantCoords['lng'])
            : 0;

        $earningAmount = calculateDriverPayout($pickup->weight_kg ?? $bin?->fill_level ?? 0, $distanceKm);

        \App\Models\DriverEarning::create([
            'driver_id'   => $driver->id,
            'amount'      => $earningAmount,
            'description' => "Pickup #{$pickup->id} — {$distanceKm} km · " . round($pickup->weight_kg ?? 0, 1) . " kg",
        ]);

        // Daily bonus: 3rd+ completion today earns ₹100 bonus
        $todayCount = \App\Models\Pickup::where('driver_id', $driver->id)
            ->where('status', 'completed')
            ->whereDate('updated_at', today())
            ->count();

        if ($todayCount >= 3) {
            $bonusAlreadyGiven = \App\Models\DriverEarning::where('driver_id', $driver->id)
                ->whereDate('created_at', today())
                ->where('description', 'like', 'Daily Bonus%')
                ->exists();

            if (!$bonusAlreadyGiven) {
                \App\Models\DriverEarning::create([
                    'driver_id'   => $driver->id,
                    'amount'      => 100,
                    'description' => 'Daily Bonus — 3+ disposals completed today 🎉',
                ]);
            }
        }

        return redirect()->route('dashboard')->with('success', 'Pickup completed! Earnings recorded.');
    })->name('driver.complete-pickup');

    Route::get('/driver/my-route', function () {
        $activePickup = \App\Models\Pickup::with('bin')
            ->where('driver_id', auth()->id())
            ->whereIn('status', ['scheduled', 'accepted', 'reached', 'collected'])
            ->first();
            
        $wastePlantConfig = \App\Models\SystemConfiguration::where('key', 'waste_plant_location')->first();
        $wastePlantCoords = $wastePlantConfig ? json_decode($wastePlantConfig->value, true) : ['lat' => 31.3, 'lng' => 75.6];

        return Inertia::render('Driver/RouteView', [
            'activePickup' => $activePickup,
            'wastePlant' => $wastePlantCoords,
            'driverLocation' => ['lat' => 31.3260, 'lng' => 75.5762] // Mock current location
        ]);
    })->name('driver.route');
    
    Route::get('/driver/incidents', function () {
        return Inertia::render('Driver/Incidents');
    })->name('driver.incidents');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
