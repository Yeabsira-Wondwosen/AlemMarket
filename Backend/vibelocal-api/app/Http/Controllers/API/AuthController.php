<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // 📝 1. Handle Registration Flow
    public function register(Request $request)
    {
        $fields = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users,email|max:255',
            'password' => 'required|string|min:6|confirmed' // Checks password_confirmation from React
        ]);

        // Create the user in your database
        $user = User::create([
            'name' => $fields['name'],
            'email' => $fields['email'],
            'password' => Hash::make($fields['password']) // Securely hashes password
        ]);

        // Generate Sanctum Access Token
        $token = $user->createToken('market_token')->plainTextToken;

        return response([
            'user' => $user,
            'token' => $token
        ], 201);
    }

    // 🔑 2. Handle Login Flow
    public function login(Request $request)
    {
        $fields = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string'
        ]);

        // Check if user email exists
        $user = User::where('email', $fields['email'])->first();

        // Check if password matches database hash
        if (!$user || !Hash::check($fields['password'], $user->password)) {
            return response([
                'message' => 'Invalid email or password combination.'
            ], 401);
        }

        // Generate a new token for this session
        $token = $user->createToken('market_token')->plainTextToken;

        return response([
            'user' => $user,
            'token' => $token
        ], 200);
    }

    // 🚪 3. Handle Logout Flow
    public function logout(Request $request)
    {
        // Delete the active token that made this request
        $request->user()->currentAccessToken()->delete();

        return response([
            'message' => 'Logged out successfully, token destroyed.'
        ], 200);
    }
}