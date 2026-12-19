<?php
namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\Chambre;
use App\Services\AuthClientService;
use App\Services\RabbitMQPublisher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Exception;

class PublicReservationController extends Controller
{
    protected $authClient;
    protected $publisher;

    public function __construct(AuthClientService $authClient, RabbitMQPublisher $publisher)
    {
        $this->authClient = $authClient;
        $this->publisher = $publisher;
    }

    // Permet au client de voir les chambres disponibles pour ses dates
    public function availableRooms(Request $request)
    {
        $request->validate([
            'dateDebut' => 'required|date',
            'dateFin' => 'required|date|after:dateDebut',
        ]);

        $dateDebut = $request->dateDebut;
        $dateFin = $request->dateFin;

        // On récupère les chambres qui n'ont PAS de réservation qui chevauche ces dates
        $chambresDisponibles = Chambre::whereNotIn('numeroChambre', function ($query) use ($dateDebut, $dateFin) {
            $query->select('numeroChambre')
                ->from('reservation')
                ->whereIn('etatReservation', ['EN_ATTENTE', 'CONFIRMEE', 'EN_COURS'])
                ->where(function ($q) use ($dateDebut, $dateFin) {
                    $q->whereBetween('dateDebut', [$dateDebut, $dateFin])
                      ->orWhereBetween('dateFin', [$dateDebut, $dateFin])
                      ->orWhere(function ($sub) use ($dateDebut, $dateFin) {
                          $sub->where('dateDebut', '<=', $dateDebut)->where('dateFin', '>=', $dateFin);
                      });
                });
        })->where('disponibilite', true)->get();

        return response()->json($chambresDisponibles);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'numeroChambre' => 'required|integer|exists:chambre,numeroChambre',
            'dateDebut' => 'required|date',
            'dateFin' => 'required|date|after:dateDebut',
            'customerInfo.identite' => 'required|string',
            'customerInfo.nom' => 'required|string',
            'customerInfo.prenom' => 'required|string',
            'customerInfo.email' => 'required|email',
            'customerInfo.telephone' => 'nullable|string',
            'services' => 'nullable|array',
            'services.*.idService' => 'required|integer|exists:service,idService',
            'services.*.quantite' => 'required|integer|min:1'
        ]);

        try {
            // 1. On cherche ou on crée le client dans l'auth-service
                        // 1. On cherche ou on crée le client dans l'auth-service
            $client = $this->authClient->findByIdentity($validated['customerInfo']['identite']);
            
            if (!$client) {
                $client = $this->authClient->createClient([
                    'nom' => $validated['customerInfo']['nom'],
                    'prenom' => $validated['customerInfo']['prenom'],
                    'email' => $validated['customerInfo']['email'],
                    'telephone' => $validated['customerInfo']['telephone'] ?? null,
                    'identite' => $validated['customerInfo']['identite'],
                ]);
                
                // 👇 Si la création échoue, on retente une recherche (le client a peut-être été créé entre temps)
                if (!$client) {
                    $client = $this->authClient->findByIdentity($validated['customerInfo']['identite']);
                    
                    if (!$client) {
                        throw new Exception("Impossible de créer ou de trouver le profil client. Vérifiez l'identité.");
                    }
                }
            }

            // 2. On crée la réservation
            $reservation = DB::transaction(function () use ($validated, $client) {
                Chambre::where('numeroChambre', $validated['numeroChambre'])->lockForUpdate()->firstOrFail();

                sleep(3);

                $conflit = Reservation::where('numeroChambre', $validated['numeroChambre'])
                    ->whereIn('etatReservation', ['EN_ATTENTE', 'CONFIRMEE', 'EN_COURS'])
                    ->where(function ($q) use ($validated) {
                        $q->whereBetween('dateDebut', [$validated['dateDebut'], $validated['dateFin']])
                          ->orWhereBetween('dateFin', [$validated['dateDebut'], $validated['dateFin']])
                          ->orWhere(function ($sub) use ($validated) {
                              $sub->where('dateDebut', '<=', $validated['dateDebut'])->where('dateFin', '>=', $validated['dateFin']);
                          });
                    })->exists();

                if ($conflit) throw new Exception('CHAMBRE_DEJA_RESERVEE');

                $newReservation = Reservation::create([
                    'idClient' => $client['idClient'],
                    'numeroChambre' => $validated['numeroChambre'],
                    'dateDebut' => $validated['dateDebut'],
                    'dateFin' => $validated['dateFin'],
                    'etatReservation' => 'EN_ATTENTE',
                ]);

                // 3. Ajouter les services s'il y en a
                if (!empty($validated['services'])) {
                foreach ($validated['services'] as $srv) {
                    $serviceModel = \App\Models\Service::findOrFail($srv['idService']);
                    $newReservation->services()->create([
                        'idService' => $srv['idService'],
                        'quantite' => $srv['quantite'],
                        'montantTotal' => $serviceModel->tarif * $srv['quantite'],
                    ]);
                }
            }

                return $newReservation;
            });


            $dateDebut = \Carbon\Carbon::parse($reservation->dateDebut)->startOfDay();
            $dateFin = \Carbon\Carbon::parse($reservation->dateFin)->startOfDay();
            $nights = $dateDebut->diffInDays($dateFin);
            if ($nights <= 0) $nights = 1; 

            $room = Chambre::find($reservation->numeroChambre);
            $totalPrice = $room->tarif * $nights;

            // Ajouter le prix des services
            $servicesTotal = \App\Models\ServiceReservation::where('idReservation', $reservation->idReservation)->sum('montantTotal');
            $totalPrice += $servicesTotal;
            
            // 4. Publier l'événement pour le service de facturation
                                   // 4. Publier l'événement pour le service de facturation et de notification
            $this->publisher->publish('reservation.created', [
                'idReservation' => $reservation->idReservation,
                'idClient' => $reservation->idClient,
                'numeroChambre' => $reservation->numeroChambre,
                'dateDebut' => $reservation->dateDebut->format('Y-m-d'),
                'dateFin' => $reservation->dateFin->format('Y-m-d'),
                // 👇 AJOUTER CETTE LIGNE
                'client_email' => $client['email'] ?? $validated['customerInfo']['email'],
                'total_price' => $totalPrice,
            ]);
            return response()->json([
                'message' => 'Réservation effectuée avec succès',
                'reservation' => $reservation->load('services.service'),
                'client' => $client
            ], 201);

        } catch (Exception $e) {
            if ($e->getMessage() === 'CHAMBRE_DEJA_RESERVEE') {
                return response()->json(['error' => 'Désolé, cette chambre vient d\'être réservée.'], 409);
            }
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}