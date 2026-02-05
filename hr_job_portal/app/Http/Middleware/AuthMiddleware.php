<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AuthMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        // Check if the user is logged in by checking the session
        if (!$request->session()->has('user_id')) {
            // If not logged in, redirect to the login page
            return redirect('/login');
        }

        // Proceed with the request
        return $next($request);
    }
}
