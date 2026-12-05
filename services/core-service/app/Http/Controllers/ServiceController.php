<?php
namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    /**
     * GET /api/services
     * Récupérer tous les services du catalogue
     */
    public function index()
    {
        return response()->json(Service::orderBy('idService', 'asc')->get());
    }

    /**
     * GET /api/services/{id}
     */
    public function show(int $id)
    {
        $service = Service::findOrFail($id);
        return response()->json($service);
    }

    /**
     * POST /api/services
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nomService' => 'required|string|max:50',
            'description' => 'nullable|string',
            'tarif' => 'required|numeric|min:0',
        ]);

        $service = Service::create($validated);

        return response()->json([
            'message' => 'Service ajouté avec succès',
            'service' => $service,
        ], 201);
    }

    /**
     * PUT /api/services/{id}
     */
    public function update(Request $request, int $id)
    {
        $service = Service::findOrFail($id);

        $validated = $request->validate([
            'nomService' => 'sometimes|string|max:50',
            'description' => 'sometimes|nullable|string',
            'tarif' => 'sometimes|numeric|min:0',
        ]);

        $service->update($validated);

        return response()->json([
            'message' => 'Service mis à jour avec succès',
            'service' => $service->fresh(),
        ]);
    }

    /**
     * DELETE /api/services/{id}
     */
    public function destroy(int $id)
    {
        $service = Service::findOrFail($id);
        
        // Optionnel : vérifier si le service est utilisé dans des réservations avant de supprimer
        // Pour l'instant, on le supprime (le ON DELETE CASCADE de la DB gérera service_reservation)
        $service->delete();

        return response()->json([
            'message' => 'Service supprimé avec succès',
        ]);
    }
}
