<?php

namespace App\Http\Controllers;

use App\Models\CandidateDetail;
use Auth;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        // Check if the user is not authenticated
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }

        // Get the currently authenticated user
        $user = Auth::guard('web')->user();

        $candidates_data = CandidateDetail::all();
        $total_candidates = CandidateDetail::all()->count();
        $shortlisted = CandidateDetail::where('status', 'shortlisted')->count();
        $hired = CandidateDetail::where('status', 'hired')->count();
        $rejected = CandidateDetail::where('status', 'rejected')->count();
        $reviewed = CandidateDetail::where('status', 'reviewed')->count();
        $bench = CandidateDetail::where('status', 'bench')->count();
        $read_data = CandidateDetail::whereNot('status', 'pending')->count();
        $unread_data = CandidateDetail::where('status', 'pending')->count();
        // Initialize arrays to store monthly counts for each status
        $months = range(1, 12);  // For months from January to December
        $shortlisted_data = [];
        $hired_data = [];
        $rejected_data = [];
        $bench_data = [];
        // Loop through each month to fetch the counts
        foreach ($months as $month) {
            // Get counts for each status by month
            $shortlisted_data[] = CandidateDetail::where('status', 'shortlisted')
                ->whereMonth('created_at', $month)
                ->count();

            $hired_data[] = CandidateDetail::where('status', 'hired')
                ->whereMonth('created_at', $month)
                ->count();

            $rejected_data[] = CandidateDetail::where('status', 'rejected')
                ->whereMonth('created_at', $month)
                ->count();

            $bench_data[] = CandidateDetail::where('status', 'bench')
                ->whereMonth('created_at', $month)
                ->count();
        }

        // Prepare data to pass to the view
        $params = [
            "shortlisted_data" => $shortlisted_data,
            "hired_data" => $hired_data,
            "rejected_data" => $rejected_data,
            "candidates_data" => $candidates_data,
            "total_candidates" => $total_candidates,
            "read_data" => $read_data,
            "unread_data" => $unread_data,
            "shortlisted" => $shortlisted,  // Fixed typo here
            "hired" => $hired,
            "rejected" => $rejected,
            "reviewed" => $reviewed,
            "bench" => $bench, 
            "user" => $user,
        ];

        // Render the dashboard view with the data
        return view('admin.dashboard')->with($params);
    }
}
