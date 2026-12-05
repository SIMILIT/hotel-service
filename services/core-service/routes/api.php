<?php
// Test sync
use App\Http\Controllers\ChambreController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\Admin\ReservationController as AdminReservationController;
use App\Http\Controllers\PublicReservationController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ReceptionistDashboardController;

use Illuminate\Support\Facades\Route;

Route::apiResource('chambres', ChambreController::class)
    ->parameters(['chambres' => 'numero']);


Route::apiResource('services', ServiceController::class)
    ->parameters(['services' => 'id']);


// --- Réservations (Public / Client en ligne) ---
Route::prefix('public')->group(function () {
    Route::get('/available-rooms', [PublicReservationController::class, 'availableRooms']);
    Route::post('/reservations', [PublicReservationController::class, 'store']);
});

// --- Réservations (Admin / Réceptionniste) ---
// --- Réservations et Dashboards (Admin / Réceptionniste) ---
Route::prefix('admin')->group(function () {
    // 1. Réservations
    Route::apiResource('reservations', AdminReservationController::class)->parameters(['reservations' => 'id']);
    
    Route::patch('reservations/{id}/checkin', [AdminReservationController::class, 'checkIn']);
    Route::patch('reservations/{id}/checkout', [AdminReservationController::class, 'checkOut']);
    Route::patch('reservations/{id}/status', [AdminReservationController::class, 'updateStatus']);
    
    Route::post('reservations/{id}/services', [AdminReservationController::class, 'assignService']);
    Route::delete('reservations/{id}/services/{idServiceReservation}', [AdminReservationController::class, 'removeService']);

    // 2. Dashboard Admin
    Route::get('dashboard/stats', [DashboardController::class, 'getStats']);
    Route::get('dashboard/recent-reservations', [DashboardController::class, 'getRecentReservations']);
    Route::get('dashboard/reservation-stats', [DashboardController::class, 'getReservationStats']);
    Route::get('dashboard/revenue-stats', [DashboardController::class, 'getRevenueStats']);

    // 3. Dashboard Réceptionniste (BIEN À L'INTÉRIEUR DU GROUPE ADMIN)
    Route::get('receptionist/stats', [ReceptionistDashboardController::class, 'getStats']);
    Route::get('receptionist/recent-reservations', [ReceptionistDashboardController::class, 'getRecentReservations']);
    Route::get('receptionist/recent-clients', [ReceptionistDashboardController::class, 'getRecentClients']);
    Route::get('receptionist/reservation-chart', [ReceptionistDashboardController::class, 'getReservationChartData']);
});