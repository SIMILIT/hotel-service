<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Chambre;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class DashboardController extends Controller
{
    public function getStats()
    {
        // 1. Taux d'occupation et chambres disponibles (Core-Service)
        $totalChambres = Chambre::count();
        $chambresOccupees = Reservation::where('dateDebut', '<=', now()->toDateString())
            ->where('dateFin', '>=', now()->toDateString())
            ->whereIn('etatReservation', ['CONFIRMEE', 'EN_COURS'])
            ->distinct('numeroChambre')
            ->count('numeroChambre');

        $tauxOccupation = $totalChambres > 0 ? round(($chambresOccupees / $totalChambres) * 100, 2) : 0;
        $chambresDisponibles = $totalChambres - $chambresOccupees;

        // 2. Revenus (Appel au Billing-Service - FastAPI)
        // Note : Pour l'instant on simule, car le billing-service n'est peut-être pas encore prêt.
        // Plus tard, on fera un Http::get('http://billing-service:8000/api/dashboard/revenues')
        $revenus = $this->getRevenusFromBillingService();

        return response()->json([
            'status' => 'success',
            'taux_occupation' => $tauxOccupation,
            'chambres_disponibles' => $chambresDisponibles,
            'revenu_quotidien' => $revenus['quotidien'] ?? 0,
            'revenu_mensuel' => $revenus['mensuel'] ?? 0,
        ]);
    }

    public function getRecentReservations()
    {
        // On récupère les 5 dernières réservations (Core-Service)
        $reservations = Reservation::orderBy('dateDebut', 'desc')
            ->take(5)
            ->get();

        // On doit récupérer les noms des clients depuis l'Auth-Service
        $authUrl = env('AUTH_SERVICE_URL', 'http://auth-service:8000');
        
        $formattedReservations = $reservations->map(function ($res) use ($authUrl) {
            // Appel HTTP à l'auth-service pour avoir le nom du client
            $clientName = "Client #" . $res->idClient; // Valeur par défaut
            try {
                $response = Http::timeout(2)->get("{$authUrl}/api/clients/{$res->idClient}");
                if ($response->successful()) {
                    $client = $response->json();
                    $clientName = $client['nom'] . ' ' . $client['prenom'];
                }
            } catch (\Exception $e) {
                // Silencieux en cas d'erreur réseau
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

    public function getReservationStats()
    {
        $stats = Reservation::selectRaw('DATE(dateDebut) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get();
            
        return response()->json($stats);
    }

    // --- MÉTHODES PRIVÉES / SIMULATIONS ---

    private function getRevenusFromBillingService()
    {
        // TODO: Remplacer par un vrai appel HTTP vers le billing-service quand il sera prêt
        /*
        try {
            $response = Http::get('http://billing-service:8000/api/dashboard/revenues');
            if ($response->successful()) return $response->json();
        } catch (\Exception $e) {}
        */
        
        return [
            'quotidien' => 1500.00, // Simulé pour le test
            'mensuel' => 45000.00   // Simulé pour le test
        ];
    }

    public function getRevenueStats()
    {
        // TODO: Appeler le billing-service ici aussi
        // Pour l'instant on renvoie des fausses données pour tester le graphique
        return response()->json([
            ['date' => now()->subDays(2)->format('Y-m-d'), 'revenue' => 1200],
            ['date' => now()->subDays(1)->format('Y-m-d'), 'revenue' => 1800],
            ['date' => now()->format('Y-m-d'), 'revenue' => 1500],
        ]);
    }
}
