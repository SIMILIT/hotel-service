<?php
// Test sync
use App\Http\Controllers\ChambreController;
use Illuminate\Support\Facades\Route;

Route::apiResource('chambres', ChambreController::class)
    ->parameters(['chambres' => 'numero']);