<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\DonorController;
use App\Http\Controllers\RecipientController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\ConsentController;
use App\Http\Controllers\AdminController;

/*
|--------------------------------------------------------------------------
| API Routes — EDRMS
|--------------------------------------------------------------------------
*/

// ── Public (no auth) ──
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ── Authenticated ──
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // ── Donors ──
    Route::get('/donors', [DonorController::class, 'index']);
    Route::post('/donors', [DonorController::class, 'store']);
    Route::get('/donors/{id}', [DonorController::class, 'show']);
    Route::put('/donors/{id}', [DonorController::class, 'update']);
    Route::patch('/donors/{id}/status', [DonorController::class, 'updateStatus'])
         ->middleware('role:admin,clinician');

    // ── Recipients ──
    Route::get('/recipients', [RecipientController::class, 'index']);
    Route::post('/recipients', [RecipientController::class, 'store']);
    Route::get('/recipients/{id}', [RecipientController::class, 'show']);
    Route::put('/recipients/{id}', [RecipientController::class, 'update']);

    // ── Matching ──
    Route::post('/matches/generate/{recipientId}', [MatchController::class, 'generate'])
         ->middleware('role:admin,clinician');
    Route::get('/matches', [MatchController::class, 'index']);
    Route::get('/matches/{id}', [MatchController::class, 'show']);
    Route::patch('/matches/{id}/review', [MatchController::class, 'review'])
         ->middleware('role:admin,clinician');

    // ── Consents ──
    Route::get('/consents', [ConsentController::class, 'index']);
    Route::post('/consents', [ConsentController::class, 'store']);
    Route::patch('/consents/{id}/revoke', [ConsentController::class, 'revoke']);

    // ── Admin ──
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/statistics', [AdminController::class, 'statistics']);
        Route::get('/audit-logs', [AdminController::class, 'auditLogs']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{id}/toggle', [AdminController::class, 'toggleUserStatus']);
        Route::get('/matching-weights', [AdminController::class, 'getWeights']);
        Route::put('/matching-weights', [AdminController::class, 'updateWeights']);
        Route::post('/clinicians', [AdminController::class, 'createClinician']);
        Route::get('/pending-donors', [AdminController::class, 'pendingDonors']);
    });
});
