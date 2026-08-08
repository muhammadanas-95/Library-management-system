<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\LmsFormatter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'roll_no' => ['required', 'string', 'max:50', 'unique:users,roll_no'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:30'],
            'department' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:6'],
            'confirmPassword' => ['required', 'same:password'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'roll_no' => $validated['roll_no'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'department' => $validated['department'],
            'password' => Hash::make($validated['password']),
            'role' => 'student',
            'status' => 'active',
        ]);

        return $this->tokenResponse($user, 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()
            ->where('email', $validated['id'])
            ->orWhere('roll_no', $validated['id'])
            ->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials.',
            ], 401);
        }

        if (($user->status ?? 'active') !== 'active') {
            return response()->json([
                'message' => 'Your account is suspended.',
            ], 403);
        }

        return $this->tokenResponse($user);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json(LmsFormatter::user($request->user()));
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    private function tokenResponse(User $user, int $status = 200): JsonResponse
    {
        $token = $user->createToken('lms-api')->plainTextToken;

        return response()->json([
            'user' => LmsFormatter::user($user),
            'token' => $token,
        ], $status);
    }
}
