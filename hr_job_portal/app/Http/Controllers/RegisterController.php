<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Yajra\DataTables\DataTables;

class RegisterController extends Controller
{
    // Show the admin login form
    public function showRegisterForm()
    {
        return view('admin.auth.register');  // Pointing to admin/auth/registration.blade.php
    }

    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users', // Ensure unique email
            'password' => 'required|string',
        ]);

        // Create the user first
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'status' => 'pending'
        ]);

        // Update the role with the user ID after creation
        $user->update(['role' => $user->id]);

        return redirect()->route('admin.login')->with('success', 'Registration successful!');
    }

    public function RegisteredUsersPage()
    {
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }

        // Get the currently authenticated user
        $user = Auth::guard('web')->user();


        // Pass user data to the view
        $params = ["user" => $user];

        // Return the partial view with pending candidates
        return view('client.registered-users.registered-users')->with($params);
    }

    public function getRegisteredUsers(Request $request)
    {
        // Initialize the query to fetch all users (excluding the main admin) along with their status
        $query = User::select(['id', 'name', 'email', 'role', 'status', 'created_at'])
            ->where('role', '!=', 1); // Exclude admin users
    
        // Apply search filter if provided
        if ($request->has('search') && !empty($request->search)) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%')
                  ->orWhere('status', 'like', '%' . $request->search . '%'); // Adjust the filter to match your requirements
            });
        }
    
        // Apply date filtering if fromDate and toDate are provided
        if (!empty($request->fromDate) && !empty($request->toDate)) {
            $fromDate = \Carbon\Carbon::parse($request->fromDate)->startOfDay();
            $toDate = \Carbon\Carbon::parse($request->toDate)->endOfDay();
    
            if ($fromDate->eq($toDate)) {
                $query->whereDate('created_at', $fromDate);
            } else {
                $query->whereBetween('created_at', [$fromDate, $toDate]);
            }
        }
    
        // Apply status filter if provided
        if ($request->has('status') && !empty($request->status)) {
            $query->where('status', $request->status);
        }
    
        // Fetch users with the applied filters
        $users = $query->get();
    
        // Return DataTables response
        return DataTables::of($users)
            ->editColumn('created_at', function ($user) {
                return $user->created_at->format('Y-m-d'); // Format the date correctly
            })
            ->make(true);
    }
    

    public function approveUser($id)
    {
        $user = User::findOrFail($id);
        $user->status = 'approve';
        $user->save();

        return response()->json(['success' => 'User approved successfully.']);
    }

    public function rejectUser($id)
    {
        $user = User::findOrFail($id);
        $user->status = 'reject';
        $user->save();

        return response()->json(['success' => 'User rejected successfully.']);
    }

    public function countApprovedUsers()
{
    // Fetch the count of approved users
    $approvedCount = User::where('status', 'pending')->count();

    return response()->json(['approvedCount' => $approvedCount]);
}


}
