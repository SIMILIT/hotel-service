<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;


// Route publique pour se connecter
Route::post('/login', [AuthController::class, 'login']);

// Route protégée (pour tester si le token fonctionne)
Route::middleware('auth:api')->get('/me', function (Request $request) {
    return $request->user();
});

// Clients
Route::get('/clients/search', [ClientController::class, 'search']); // ⚠️ AVANT apiResource !
Route::apiResource('clients', ClientController::class)
    ->parameters(['clients' => 'idClient']);