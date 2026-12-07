<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class ReceptionistDashboardController extends Controller
{
    public function getStats()
    {
        $reservationsToday = Reservation::whereDate('dateDebut', now()->toDateString())->count();
        $occupiedRooms = Reservation::where('dateDebut', '<=', now()->toDateString())
            ->where('dateFin', '>=', now()->toDateString())
            ->whereIn('etatReservation', ['CONFIRMEE', 'EN_COURS'])
            ->distinct('numeroChambre')
            ->count('numeroChambre');

        // 🚀 OPTIMISATION : On met en cache le nombre de clients pendant 5 minutes
        // (Inutile d'appeler l'auth-service à chaque rafraîchissement de page)
        $activeClients = Cache::remember('active_clients_count', 300, function () {
            try {
                $response = Http::timeout(3)->get(env('AUTH_SERVICE_URL', 'http://auth-service:8000') . '/api/clients');
                return $response->successful() ? count($response->json()) : 0;
            } catch (\Exception $e) {
                return 0;
            }
        });

        $dailyRevenue = 0;
        try {
            $response = Http::timeout(5)->get('http://billing-service:8000/rapports/dashboard-revenues');
            if ($response->successful()) {
                $dailyRevenue = $response->json()['quotidien'];
            }
        } catch (\Exception $e) {
            \Log::error("Erreur BillingService (Revenu Réceptionniste): " . $e->getMessage());
        }

        return response()->json([
            'reservationsToday' => $reservationsToday,
            'activeClients' => $activeClients,
            'occupiedRooms' => $occupiedRooms,
            'dailyRevenue' => $dailyRevenue,
        ]);
    }

        public function getRecentReservations()
    {
        $reservations = Reservation::orderBy('dateDebut', 'desc')->take(5)->get();
        $authUrl = env('AUTH_SERVICE_URL', 'http://auth-service:8000');

        // 1. Préparer un tableau de requêtes (pas une Collection)
        $requests = [];
        foreach ($reservations as $index => $res) {
            $requests[$index] = $poolUrl = "{$authUrl}/api/clients/{$res->idClient}";
        }

        // 2. Exécuter les requêtes en parallèle
        $responses = Http::pool(function ($pool) use ($requests) {
            $poolRequests = [];
            foreach ($requests as $key => $url) {
                $poolRequests[$key] = $pool->timeout(2)->get($url);
            }
            return $poolRequests;
        });

        // 3. Formater les résultats de manière sécurisée
        $formattedReservations = $reservations->map(function ($res, $index) use ($responses) {
            $clientName = "Client #" . $res->idClient;
            
            // On vérifie que la réponse existe, que c'est bien une Response, et que c'est un succès
            if (
                isset($responses[$index]) && 
                $responses[$index] instanceof \Illuminate\Http\Client\Response && 
                $responses[$index]->successful()
            ) {
                $client = $responses[$index]->json();
                if (isset($client['nom']) && isset($client['prenom'])) {
                    $clientName = $client['nom'] . ' ' . $client['prenom'];
                }
            }

            return [
                'nom' => $clientName,
                'numeroChambre' => $res->numeroChambre,
                'dateDebut' => $res->dateDebut->format('Y-m-d'),
                'etatReservation' => $res->etatReservation,
            ];
        });

        return response()->json($formattedReservations);
    }

    public function getRecentClients()
    {
        // 🚀 OPTIMISATION : On met en cache la liste des clients récents
        return Cache::remember('recent_clients', 300, function () {
            try {
                $response = Http::timeout(3)->get(env('AUTH_SERVICE_URL', 'http://auth-service:8000') . '/api/clients');
                if ($response->successful()) {
                    return collect($response->json())->sortByDesc('idClient')->take(5)->values()->all();
                }
            } catch (\Exception $e) {
                Log::error("Erreur AuthService: " . $e->getMessage());
            }
            return [];
        });
    }

    public function getReservationChartData()
    {
        $startOfWeek = now()->startOfWeek();
        $endOfWeek = now()->endOfWeek();

        $data = Reservation::selectRaw('DAYNAME(dateDebut) as name, COUNT(*) as reservations')
            ->whereBetween('dateDebut', [$startOfWeek, $endOfWeek])
            ->groupBy('name')
            ->get();
            
        return response()->json($data);
    }
}