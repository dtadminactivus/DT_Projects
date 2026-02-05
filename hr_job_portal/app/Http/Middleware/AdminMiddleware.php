<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        // Check if the user is logged in
        if (!Auth::guard('web')->check()) {
            // Redirect to the admin login page if not authenticated
            return redirect()->route('admin.login')->with('status', 'Please log in to access this page.');
        }
        

        // Proceed with the request
        return $next($request);
    }
}
