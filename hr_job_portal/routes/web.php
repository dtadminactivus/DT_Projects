<?php

use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CandidateDetailController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\RegisterController;

Route::get('/', function () {
    return redirect()->route('admin.login');
});

// Group routes under the 'admin' prefix and apply the 'admin' middleware
Route::prefix('admin')->group(function () {

    // Public routes
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('admin.login');
    Route::post('/login', [LoginController::class, 'login'])->name('admin.login.submit');

    // Protected routes - Require admin middleware
    // Route::middleware(['admin'])->group(function () {

    Route::get('/logout', [LoginController::class, 'logout'])->name('admin.logout');
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('admin.dashboard');

    Route::get('candidates', [CandidateDetailController::class, 'index'])->name('candidates');
    Route::get('candidates/data', [CandidateDetailController::class, 'getCandidatesData'])->name('candidates.data');
    Route::post('/update-status', [CandidateDetailController::class, 'updateStatus'])->name('candidates-status.update');
    // Route to fetch candidate details
    Route::get('candidates/{id}/details', [CandidateDetailController::class, 'show'])->name('candidates.details');

    Route::get('applications', function () {
        return view('admin.applications.applications');
    })->name('applications');

    Route::get('/pending-applications', [CandidateDetailController::class, 'showpendingcandidate'])->name('admin.pending-applications');

    Route::post('/store-pending-candidate', [CandidateDetailController::class, 'storePendingCandidate'])->name('store.pending.candidate');

    Route::get('/get-pending-candidates', [CandidateDetailController::class, 'getPendingCandidatesData'])->name('get.pending.candidates');

    Route::post('/pending-candidates/{id}', [CandidateDetailController::class, 'updateStatusTwo'])->name('admin.update.pending.candidates');

    Route::get('/approved-applications', [CandidateDetailController::class, 'showapprovecandidate'])->name('admin.approved-applications');

    Route::get('/request-applications', [CandidateDetailController::class, 'requestcandidate'])->name('admin.requested-applications');

    Route::get('/get-candidates-bench-data', [CandidateDetailController::class, 'getCandidatesBenchData'])->name('candidates.bench.data');

    Route::get('/show-approve-candidates', [CandidateDetailController::class, 'approvedCandidates'])->name('get.approved.candidates');

    Route::get('/applications-two', [CandidateDetailController::class, 'showApplicationstwo'])->name('admin.applications-two');

    Route::get('/show-applications-two', [CandidateDetailController::class, 'getApplicationstwo'])->name('get.approved.application.two');

    Route::get('/notification-count', [LoginController::class, 'getNotifyCount'])->name('notification.count');

    Route::get('/register', [RegisterController::class, 'showRegisterForm'])->name('admin.register');

    Route::post('register', [RegisterController::class, 'register'])->name('register');

    Route::get('/registered-users', [RegisterController::class, 'RegisteredUsersPage'])->name('admin.registered-users');

    Route::get('/get-registered-users', [RegisterController::class, 'getRegisteredUsers'])->name('get.registered-users.data');

    Route::get('/registered-users/approve/{id}', [RegisterController::class, 'approveUser'])->name('admin.users.approve');

    Route::get('/registered-users/reject/{id}', [RegisterController::class, 'rejectUser'])->name('admin.users.reject');

    Route::post('/update/pending/candidates/bulk', [CandidateDetailController::class, 'bulkApprove'])->name('admin.update.pending.candidates.bulk');

    Route::get('/approved-users/count', [RegisterController::class, 'countApprovedUsers'])->name('approved-users.count');

});
