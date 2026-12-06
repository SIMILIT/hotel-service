<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\UtilisateurController;
use App\Http\Middleware\AdminOnly;

// Login (non protege)
Route::post('/login', [AuthController::class, 'login']);

// Clients (search AVANT apiResource !)
Route::get('/clients/search', [ClientController::class, 'search']);
Route::apiResource('clients', ClientController::class)
    ->parameters(['clients' => 'idClient']);

// Routes protegees par Sanctum (Authentification requise)
Route::middleware('auth:sanctum')->group(function () {
    
    Route::get('/me', function (Request $request) {
        return $request->user();
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    // Gestion des utilisateurs : Administrateur uniquement (Membre 1)
    Route::middleware(AdminOnly::class)->group(function () {
        Route::get('/utilisateurs', [UtilisateurController::class, 'index']);
        Route::post('/utilisateurs', [UtilisateurController::class, 'store']);
        Route::put('/utilisateurs/{id}', [UtilisateurController::class, 'update']);
        Route::delete('/utilisateurs/{id}', [UtilisateurController::class, 'destroy']);
    });
    
}); // 👈 Une seule accolade pour fermer le groupe "auth:sanctum" à la fin