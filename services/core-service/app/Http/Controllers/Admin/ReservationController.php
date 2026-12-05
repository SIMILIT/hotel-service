<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Chambre;
use App\Models\Service;
use App\Services\RabbitMQPublisher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Exception;

class ReservationController extends Controller
{
    public function index()
    {
        return response()->json(
            Reservation::with(['chambre', 'services.service'])->orderBy('dateDebut', 'desc')->get()
        );
    }

    public function show($id)
    {
        $reservation = Reservation::with(['chambre', 'services.service'])->findOrFail($id);
        return response()->json($reservation);
    }

    public function store(Request $request, RabbitMQPublisher $publisher)
    {
        $validated = $request->validate([
            'idClient' => 'required|integer',
            'numeroChambre' => 'required|integer|exists:chambre,numeroChambre',
            'dateDebut' => 'required|date',
            'dateFin' => 'required|date|after:dateDebut',
            'etatReservation' => 'sometimes|in:EN_ATTENTE,CONFIRMEE,EN_COURS,TERMINEE,ANNULEE'
        ]);

        try {
            $reservation = DB::transaction(function () use ($validated) {
                Chambre::where('numeroChambre', $validated['numeroChambre'])->lockForUpdate()->firstOrFail();

                $this->checkDateConflict($validated['numeroChambre'], $validated['dateDebut'], $validated['dateFin']);

                return Reservation::create([
                    'idClient' => $validated['idClient'],
                    'numeroChambre' => $validated['numeroChambre'],
                    'dateDebut' => $validated['dateDebut'],
                    'dateFin' => $validated['dateFin'],
                    'etatReservation' => $validated['etatReservation'] ?? 'EN_ATTENTE',
                ]);
            });

            $publisher->publish('reservation.created', [
                'idReservation' => $reservation->idReservation,
                'idClient' => $reservation->idClient,
                'numeroChambre' => $reservation->numeroChambre,
                'dateDebut' => $reservation->dateDebut->format('Y-m-d'),
                'dateFin' => $reservation->dateFin->format('Y-m-d'),
            ]);

            return response()->json([
                'message' => 'Réservation créée avec succès',
                'reservation' => $reservation
            ], 201);

        } catch (Exception $e) {
            if ($e->getMessage() === 'CHAMBRE_DEJA_RESERVEE') {
                return response()->json(['error' => 'Cette chambre est déjà réservée pour ces dates.'], 409);
            }
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $reservation = Reservation::findOrFail($id);

        $validated = $request->validate([
            'idClient' => 'sometimes|integer',
            'numeroChambre' => 'sometimes|integer|exists:chambre,numeroChambre',
            'dateDebut' => 'sometimes|date',
            'dateFin' => 'sometimes|date|after:dateDebut',
            'etatReservation' => 'sometimes|in:EN_ATTENTE,CONFIRMEE,EN_COURS,TERMINEE,ANNULEE'
        ]);

        try {
            DB::transaction(function () use ($validated, $reservation) {
                $room = $validated['numeroChambre'] ?? $reservation->numeroChambre;
                $start = $validated['dateDebut'] ?? $reservation->dateDebut->format('Y-m-d');
                $end = $validated['dateFin'] ?? $reservation->dateFin->format('Y-m-d');

                // Si les dates ou la chambre changent, on revérifie les conflits
                if (isset($validated['numeroChambre']) || isset($validated['dateDebut']) || isset($validated['dateFin'])) {
                    Chambre::where('numeroChambre', $room)->lockForUpdate()->firstOrFail();
                    $this->checkDateConflict($room, $start, $end, $reservation->idReservation);
                }

                $reservation->update($validated);
            });

            return response()->json(['message' => 'Réservation mise à jour', 'reservation' => $reservation->fresh()]);
        } catch (Exception $e) {
            if ($e->getMessage() === 'CHAMBRE_DEJA_RESERVEE') {
                return response()->json(['error' => 'Cette chambre est déjà réservée pour ces dates.'], 409);
            }
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        $reservation = Reservation::findOrFail($id);
        $reservation->delete();
        return response()->json(['message' => 'Réservation supprimée avec succès']);
    }

    // --- ACTIONS MÉTIER ---

    public function checkIn($id)
    {
        $reservation = Reservation::findOrFail($id);

        if ($reservation->etatReservation !== 'CONFIRMEE') {
            return response()->json(['error' => 'La réservation doit être CONFIRMEE pour faire un check-in.'], 400);
        }

        $reservation->update(['etatReservation' => 'EN_COURS']);
        return response()->json(['message' => 'Check-in effectué avec succès', 'reservation' => $reservation]);
    }

    public function checkOut($id)
    {
        $reservation = Reservation::findOrFail($id);

        if ($reservation->etatReservation !== 'EN_COURS') {
            return response()->json(['error' => 'La réservation doit être EN_COURS pour faire un check-out.'], 400);
        }

        $reservation->update(['etatReservation' => 'TERMINEE']);
        return response()->json(['message' => 'Check-out effectué avec succès', 'reservation' => $reservation]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'etatReservation' => 'required|in:EN_ATTENTE,CONFIRMEE,EN_COURS,TERMINEE,ANNULEE'
        ]);

        $reservation = Reservation::findOrFail($id);
        $reservation->update(['etatReservation' => $request->etatReservation]);

        return response()->json(['message' => 'Statut mis à jour', 'reservation' => $reservation]);
    }

    // --- GESTION DES SERVICES ---

    public function assignService(Request $request, $id)
    {
        $request->validate([
            'idService' => 'required|integer|exists:service,idService',
            'quantite' => 'required|integer|min:1'
        ]);

        $reservation = Reservation::findOrFail($id);
        $service = Service::findOrFail($request->idService);

        $montantTotal = $service->tarif * $request->quantite;

        $serviceReservation = $reservation->services()->create([
            'idService' => $service->idService,
            'quantite' => $request->quantite,
            'montantTotal' => $montantTotal,
        ]);

        return response()->json([
            'message' => 'Service affecté avec succès',
            'service_reservation' => $serviceReservation
        ], 201);
    }

    public function removeService($id, $idServiceReservation)
    {
        $reservation = Reservation::findOrFail($id);
        $serviceReservation = $reservation->services()->findOrFail($idServiceReservation);
        
        $serviceReservation->delete();

        return response()->json(['message' => 'Service désaffecté avec succès']);
    }

    // --- MÉTHODE PRIVÉE DE VÉRIFICATION ---

    private function checkDateConflict($room, $start, $end, $excludeId = null)
    {
        $query = Reservation::where('numeroChambre', $room)
            ->whereIn('etatReservation', ['EN_ATTENTE', 'CONFIRMEE', 'EN_COURS'])
            ->where(function ($q) use ($start, $end) {
                $q->whereBetween('dateDebut', [$start, $end])
                  ->orWhereBetween('dateFin', [$start, $end])
                  ->orWhere(function ($sub) use ($start, $end) {
                      $sub->where('dateDebut', '<=', $start)->where('dateFin', '>=', $end);
                  });
            });

        if ($excludeId) {
            $query->where('idReservation', '!=', $excludeId);
        }

        if ($query->exists()) {
            throw new Exception('CHAMBRE_DEJA_RESERVEE');
        }
    }
}