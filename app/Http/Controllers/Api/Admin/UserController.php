<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::withCount(['pickups', 'complaints'])
            ->when($request->role, fn($q) => $q->where('role', $request->role))
            ->when($request->search, fn($q) => $q->where('name', 'like', '%'.$request->search.'%'))
            ->paginate(20);
        return response()->json($users);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|string|min:8',
            'role'     => 'required|in:admin,driver,citizen',
        ]);
        $data['password'] = Hash::make($data['password']);
        return response()->json(User::create($data), 201);
    }

    public function show(User $user)
    {
        return response()->json($user->load(['addresses', 'pickups', 'complaints', 'routes']));
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name'  => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,'.$user->id,
            'role'  => 'sometimes|in:admin,driver,citizen',
        ]);
        $user->update($data);
        return response()->json($user);
    }

    public function destroy(User $user)
    {
        $user->delete();
        return response()->json(['message' => 'User deleted.']);
    }

    public function toggleActive(User $user)
    {
        // Using email_verified_at as active flag (null = inactive)
        if ($user->email_verified_at) {
            $user->update(['email_verified_at' => null]);
            return response()->json(['message' => 'Account deactivated.']);
        }
        $user->update(['email_verified_at' => now()]);
        return response()->json(['message' => 'Account activated.']);
    }
}
