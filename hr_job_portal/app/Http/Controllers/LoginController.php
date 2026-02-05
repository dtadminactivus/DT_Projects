<?php

namespace App\Http\Controllers;

use App\Models\ActivusUser;
use App\Models\PendingCandidateDetails;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    // Show the admin login form
    public function showLoginForm()
    {
        return view('admin.auth.login');  // Pointing to admin/auth/login.blade.php
    }

    // Handle the admin login
    public function login(Request $request)
    {
        $email = $request->input('email');
        $password = $request->input('password');

        // Retrieve the user by email
        $user = User::where('email', $email)->first();

        $credentials = [
            'email' => $email,
            'password' => $password,
        ];

        // Check if the user exists and the password is correct
        if ($user && Hash::check($password, $user->password) && Auth::guard('web')->attempt($credentials)) {
            $user = Auth::user();

            // Store user information in the session
            $request->session()->put('user_id', $user->id);
            $request->session()->put('user_name', $user->name);
            $request->session()->put('user_role', $user->role);
            $request->session()->put('status', $user->status);

            // Redirect based on role and status
            if ($user->role == 1) {
                // Main admin (role 1) goes to the dashboard
                return redirect()->route('admin.dashboard');
            } elseif (($user->role !== 1) && $user->status === 'approve') {
                // Secondary admin (roles 2 or 3) with "approve" status goes to requested applications
                return redirect()->route('admin.requested-applications');
            }
        }

        // If credentials don't match, return back with an error
        return redirect()->route('admin.login')->withErrors(['Invalid login credentials or insufficient permissions']);
    }

    // Logout function
    public function logout(Request $request)
    {
        // Clear the session
        $request->session()->flush();

        // Redirect to the admin login page
        return redirect()->route('admin.login');
    }

    public function notifyCount()
    {
        $notifyCount = PendingCandidateDetails::where('notiify_status', '0')->count();
        return $notifyCount;
    }

    public function getNotifyCount()
    {
        $user = Auth::user();
        $notifyCount = 0;
        $notifyCount2 = 0;

        if ($user->role == 1) {
            $notifyCount = PendingCandidateDetails::where('notiify_status', 0)->count();
        } elseif ($user->role !== 1) {
            $notifyCount2 = PendingCandidateDetails::where('status', 'approve')
                ->where('client_role_id', $user->role)
                ->count();
        }

        return response()->json([
            'notifyCount' => $notifyCount,
            'notifyCount2' => $notifyCount2
        ]);
    }
}
