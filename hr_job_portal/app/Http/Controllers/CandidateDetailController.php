<?php

namespace App\Http\Controllers;

use App\Models\CandidateDetail;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Contracts\View\Factory;
use Illuminate\Support\Facades\Auth;
use Yajra\DataTables\DataTables;
use App\Models\PendingCandidateDetails;
use App\Http\Controllers\LoginController;

class CandidateDetailController extends Controller
{
    /**
     * Display a listing of the candidates.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }

        // Get the currently authenticated user
        $user = Auth::guard('web')->user();

        $params = ["user" => $user];


        return view('admin.candidates.index')->with($params);
    }

    /**
     * Get all candidates' data for DataTables.
     *
     * @return \Illuminate\Http\JsonResponse
     */

    public function getCandidatesData(Request $request)
    {
        // Initialize the query with selected columns
        $candidates = CandidateDetail::select(['id', 'job_id', 'applied_on', 'name', 'email', 'contact', 'gender', 'qualification', 'exp', 'position', 'location', 'native_location', 'current_location', 'opt_relocation', 'status', 'file_name']);

        // Search filter
        if ($request->has('search') && !empty($request->search)) {
            $candidates->where(function ($query) use ($request) {
                $query->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('email', 'like', '%' . $request->search . '%')
                    ->orWhere('contact', 'like', '%' . $request->search . '%');
            });
        }

        // Status filter
        if ($request->has('status') && !empty($request->status)) {
            $candidates->where('status', $request->status);
        }

        // Date range filter
        if (!empty($request->fromDate) && !empty($request->toDate)) {
            $fromDate = Carbon::parse($request->fromDate)->startOfDay();
            $toDate = Carbon::parse($request->toDate)->endOfDay();

            if ($fromDate->eq($toDate)) {
                $candidates->whereDate('applied_on', $fromDate);
            } else {
                $candidates->whereBetween('applied_on', [$fromDate, $toDate]);
            }
        }

        // Return DataTables response
        return DataTables::of($candidates)
            ->addColumn('action', function ($candidate) {
                return '<a href="/candidates/' . $candidate->id . '/edit" class="btn btn-sm btn-primary">Edit</a>';
            })
            ->editColumn('applied_on', function ($candidate) {
                return $candidate->applied_on->format('Y-m-d');
            })
            ->rawColumns(['action'])
            ->make(true);
    }

    public function requestcandidate()
    {
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }

        // Get the currently authenticated user
        $user = Auth::guard('web')->user();


        // Pass user data to the view
        $params = ["user" => $user];

        // Check if the user has the required role
        if (($user->role !== 1) && ($user->status === 'approve')) {
            return view('admin.requested-applications.requested-applications')->with($params);
        }
    }


    // Controller code remains the same
    public function getCandidatesBenchData(Request $request)
    {
        // Fetch candidates with 'bench' status and specific conditions for client_role_id
        $candidates = CandidateDetail::where('status', 'bench')
            ->where(function ($query) {
                $query->where('client_role_id', Auth::user()->role)
                    ->orWhereNull('client_role_id');
            })
            ->select([
                'id',
                'job_id',
                'applied_on',
                'name',
                'email',
                'contact',
                'gender',
                'qualification',
                'exp',
                'position',
                'location',
                'native_location',
                'current_location',
                'opt_relocation',
                'file_name',
                'request',
                'client_role_id'
            ]);

        // Apply search filter if provided
        if ($request->has('search') && !empty($request->search)) {
            $candidates->where(function ($query) use ($request) {
                $query->Where('position', 'like', '%' . $request->search . '%')
                    ->orWhere('qualification', 'like', '%' . $request->search . '%'); // Add qualification filter
            });
        }

        // Apply date filtering if fromDate and toDate are provided
        if (!empty($request->fromDate) && !empty($request->toDate)) {
            $fromDate = Carbon::parse($request->fromDate)->startOfDay();
            $toDate = Carbon::parse($request->toDate)->endOfDay();

            if ($fromDate->eq($toDate)) {
                $candidates->whereDate('applied_on', $fromDate);
            } else {
                $candidates->whereBetween('applied_on', [$fromDate, $toDate]);
            }
        }

        // Return DataTables response
        return DataTables::of($candidates)
            ->editColumn('applied_on', function ($candidate) {
                return $candidate->applied_on ? $candidate->applied_on->format('Y-m-d') : null;
            })
            ->make(true);
    }



    public function storePendingCandidate(Request $request)
    {
        $validatedData = $request->validate([
            'job_id' => 'required|string',
            'applied_on' => 'required|date',
            'name' => 'required|string',
            'email' => 'required|string|email',
            'contact' => 'required|string',
            'gender' => 'required|string',
            'qualification' => 'required|string',
            'exp' => 'required|string',
            'position' => 'required|string',
            'location' => 'required|string',
            'native_location' => 'required|string',
            'current_location' => 'required|string',
            'file_name' => 'required|string',
        ]);

        $existingRequest = CandidateDetail::where('job_id', $validatedData['job_id'])
            ->where('email', $validatedData['email'])
            ->where('request', 2)
            ->first();

        if ($existingRequest) {
            return response()->json(['success' => false, 'message' => 'This candidate has already been requested.']);
        }

        $userRole = Auth::user()->role;
        CandidateDetail::where('job_id', $validatedData['job_id'])
            ->where('email', $validatedData['email'])
            ->update([
                'request' => 2,
                'client_role_id' => $userRole
            ]);
        $Pending = 'pending';
        $validatedData['client_role_id'] = $userRole;
        $validatedData['status'] = $Pending;
        PendingCandidateDetails::create($validatedData);

        return response()->json(['success' => true, 'message' => 'Application requested successfully.']);
    }




    public function showpendingcandidate()
    {
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }
    
        // Get the currently authenticated user
        $user = Auth::guard('web')->user();
    
        // Fetch users with status 'approve'
        $approvedUsers = User::where('status', 'approve')->get();
    
        // Pass user data and approved users to the view
        $params = [
            "user" => $user,
            "approvedUsers" => $approvedUsers
        ];
    
        // Return the partial view with pending candidates
        return view('admin.pending-applications.pending-applications')->with($params);
    }
    


    public function getPendingCandidatesData(Request $request)
    {
        $query = PendingCandidateDetails::select([
                'pending_candidates.id', 
                'pending_candidates.job_id', 
                'pending_candidates.applied_on', 
                'pending_candidates.name', 
                'pending_candidates.email', 
                'pending_candidates.gender', 
                'pending_candidates.qualification',
                'pending_candidates.exp', 
                'pending_candidates.position', 
                'pending_candidates.requested_by', 
                'pending_candidates.status',
                'pending_candidates.client_role_id',
                'users.name as user_name',
                'users.role'
            ])
            ->leftJoin('activus_users as users', 'pending_candidates.client_role_id', '=', 'users.role');
    
        // Apply client role filter if selected in the dropdown
        if ($request->has('client_role') && !empty($request->client_role)) {
            $query->where('pending_candidates.client_role_id', $request->client_role);
        }
    
        // Additional filters for search, date range, and status
        if ($request->has('search') && !empty($request->search)) {
            $query->where(function ($query) use ($request) {
                $query->where('pending_candidates.name', 'like', '%' . $request->search . '%')
                      ->orWhere('pending_candidates.email', 'like', '%' . $request->search . '%')
                      ->orWhere('pending_candidates.contact', 'like', '%' . $request->search . '%')
                      ->orWhere('pending_candidates.position', 'like', '%' . $request->search . '%')
                      ->orWhere('pending_candidates.qualification', 'like', '%' . $request->search . '%');
            });
        }
    
        if (!empty($request->fromDate) && !empty($request->toDate)) {
            $fromDate = \Carbon\Carbon::parse($request->fromDate)->startOfDay();
            $toDate = \Carbon\Carbon::parse($request->toDate)->endOfDay();
            $query->whereBetween('pending_candidates.applied_on', [$fromDate, $toDate]);
        }
    
        if ($request->has('status') && !empty($request->status)) {
            $query->where('pending_candidates.status', $request->status);
        }
    
        return DataTables::of($query)
            ->editColumn('applied_on', fn($candidate) => \Carbon\Carbon::parse($candidate->applied_on)->format('Y-m-d'))
            ->editColumn('role', fn($candidate) => $candidate->role)
            ->make(true);
    }
    


    

    // In your PendingCandidateController
    public function updatePendingStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approve,reject',
        ]);

        $candidate = PendingCandidateDetails::findOrFail($id);
        $candidate->status = $request->status; // Update status
        $candidate->save();

        return response()->json(['success' => true, 'message' => 'Status updated successfully.']);
    }

    public function show($id)
    {
        $candidate = CandidateDetail::findOrFail($id);

        // Return the partial view with candidate details
        return view('admin.candidates.partials.details', compact('candidate'));
    }

    public function updateStatus(Request $request)
    {
        // Validate the request
        $request->validate([
            'id' => 'required|integer',
            'status' => 'required|string'
        ]);

        // Find the candidate by ID
        $candidate = CandidateDetail::find($request->id);

        if ($candidate) {
            // Update the status
            $candidate->status = $request->status;
            $candidate->save();

            return response()->json(['success' => true]);
        }

        return response()->json(['success' => false, 'message' => 'Candidate not found']);
    }

    public function updateStatusTwo(Request $request, $id)
    {
        // Validate the request
        $request->validate([
            'status' => 'required|string|in:approve,reject' // Validate status input
        ]);

        // Find the candidate by ID
        $candidate = PendingCandidateDetails::find($id); // Use $id from the route

        if ($candidate) {
            // Update the status
            $candidate->status = $request->status;
            $candidate->notiify_status = 1;
            $candidate->save();

            // Create an instance of LoginController to access the method
            $loginController = new LoginController();

            // Call getNotifyCount() and retrieve the notification counts
            $notifyCounts = $loginController->getNotifyCount();

            // Return response with separate counts
            return response()->json([
                'success' => true,
                'message' => 'Candidate status updated successfully.',
                'notifyCount' => $notifyCounts->getData()->notifyCount,
                'notifyCount2' => $notifyCounts->getData()->notifyCount2
            ]);
        }

        return response()->json(['success' => false, 'message' => 'Candidate not found']);
    }



    public function showapprovecandidate()
    {
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }

        // Get the currently authenticated user
        $user = Auth::guard('web')->user();
    
        // Fetch users with status 'approve'
        $approvedUsers = User::where('status', 'approve')->get();
    
        // Pass user data and approved users to the view
        $params = [
            "user" => $user,
            "approvedUsers" => $approvedUsers
        ];
        // Pass user data to the view
       

        // Return the partial view with pending candidates
        return view('admin.approved-applications.approved-applications')->with($params);
    }

    public function approvedCandidates(Request $request)
{
    $query = PendingCandidateDetails::select([
            'pending_candidates.id',
            'pending_candidates.job_id',
            'pending_candidates.applied_on',
            'pending_candidates.name',
            'pending_candidates.email',
            'pending_candidates.gender',
            'pending_candidates.qualification',
            'pending_candidates.exp',
            'pending_candidates.position',
            'pending_candidates.requested_by',
            'pending_candidates.status',
            'pending_candidates.client_role_id',
            'users.name as user_name',
            'users.role'
        ])
        ->leftJoin('activus_users as users', 'pending_candidates.client_role_id', '=', 'users.id')
        ->where('pending_candidates.status', 'approve'); // Filter only approved candidates

    // Apply client role filter
    if ($request->filled('client_role')) {
        $query->where('pending_candidates.client_role_id', $request->client_role);
    }

    // Apply search filter
    if ($request->filled('search')) {
        $query->where(function ($q) use ($request) {
            $q->where('pending_candidates.name', 'like', '%' . $request->search . '%')
              ->orWhere('pending_candidates.email', 'like', '%' . $request->search . '%')
              ->orWhere('pending_candidates.position', 'like', '%' . $request->search . '%')
              ->orWhere('pending_candidates.qualification', 'like', '%' . $request->search . '%');
        });
    }

    // Apply date filtering if fromDate and toDate are provided
    if ($request->filled('fromDate') && $request->filled('toDate')) {
        $fromDate = \Carbon\Carbon::parse($request->fromDate)->startOfDay();
        $toDate = \Carbon\Carbon::parse($request->toDate)->endOfDay();

        $query->whereBetween('pending_candidates.applied_on', [$fromDate, $toDate]);
    }

    return DataTables::of($query)
        ->editColumn('applied_on', fn($candidate) => \Carbon\Carbon::parse($candidate->applied_on)->format('Y-m-d'))
        ->make(true);
}




    public function showApplicationstwo()
    {
        if (!Auth::guard('web')->check()) {
            return redirect()->route('admin.login');
        }

        // Get the currently authenticated user
        $user = Auth::guard('web')->user();

        // Pass user data to the view
        $params = ["user" => $user];

        // Return the partial view with pending candidates
        if (($user->role !== 1) && ($user->status === 'approve')) {
            return view('admin.applications.applications-two')->with($params);
        }
    }

    public function getApplicationstwo(Request $request)
    {
        // Start query with base conditions
        $query = PendingCandidateDetails::where('status', 'approve')
            ->where('client_role_id', Auth::user()->role);

        // Apply search if provided
        if ($request->has('search') && !empty($request->search)) {
            $query->where(function ($query) use ($request) {
                $query->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('email', 'like', '%' . $request->search . '%')
                    ->orWhere('contact', 'like', '%' . $request->search . '%');
            });
        }

        // Apply date filtering if fromDate and toDate are provided
        if (!empty($request->fromDate) && !empty($request->toDate)) {
            $fromDate = \Carbon\Carbon::parse($request->fromDate)->startOfDay();
            $toDate = \Carbon\Carbon::parse($request->toDate)->endOfDay();
            $query->whereBetween('applied_on', [$fromDate, $toDate]);
        }

        // Gender filter
        if ($request->has('gender') && !empty($request->gender)) {
            $query->where('gender', $request->gender);
        }

        // Fetch candidates with necessary fields
        $candidates = $query->select([
            'id',
            'job_id',
            'applied_on',
            'name',
            'email',
            'gender',
            'contact',
            'position',
            'exp',
            'qualification',
            'current_location',
            'native_location',
            'location',
            'file_name'
        ])
            ->get();

        // Return DataTables response
        return DataTables::of($candidates)
            ->editColumn('applied_on', function ($candidate) {
                return \Carbon\Carbon::parse($candidate->applied_on)->format('Y-m-d');
            })
            ->make(true);
    }

    public function bulkApprove(Request $request)
{
    $validated = $request->validate([
        'ids' => 'required|array',
        'status' => 'required|string',
    ]);

    $ids = $validated['ids'];
    $status = $validated['status'];
    
    // Update the status of all candidates with the given IDs
    PendingCandidateDetails::whereIn('id', $ids)->update(['status' => $status, 'notiify_status'=> 1]);

    return response()->json(['message' => 'All pending candidates have been approved.']);
}


}
