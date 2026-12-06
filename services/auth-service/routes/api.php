<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;

// 👇 LA ROUTE LOGIN DOIT ÊTRE ICI (NON PROTÉGÉE)
Route::post('/login', [AuthController::class, 'login']);

// Clients
Route::get('/clients/search', [ClientController::class, 'search']); // ⚠️ AVANT apiResource !
Route::apiResource('clients', ClientController::class)
    ->parameters(['clients' => 'idClient']);

// Routes protégées par Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', function (Request $request) {
        return $request->user();
    });
    
    // Déconnexion
    Route::post('/logout', [AuthController::class, 'logout']);
});
