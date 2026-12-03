<?php
namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    /**
     * GET /api/clients
     * Liste tous les clients (usage admin)
     */
    public function index(Request $request)
    {
        $query = Client::query();

        // Filtres optionnels
        if ($request->filled('nom')) {
            $query->where('nom', 'LIKE', '%' . $request->nom . '%');
        }
        if ($request->filled('email')) {
            $query->where('email', 'LIKE', '%' . $request->email . '%');
        }

        return response()->json($query->orderBy('dateEnregistrement', 'desc')->get());
    }

    /**
     * GET /api/clients/{idClient}
     */
    public function show(int $idClient)
    {
        $client = Client::findOrFail($idClient);
        return response()->json($client);
    }

    /**
     * GET /api/clients/search?identite=XYZ
     * Recherche par identité (CIN/Passeport) — utilisé par core-service
     * pour retrouver un client existant avant de créer une réservation.
     */
    public function search(Request $request)
    {
        $request->validate([
            'identite' => 'required|string|max:50',
        ]);

        $client = Client::where('identite', $request->identite)->first();

        if (!$client) {
            return response()->json(['message' => 'Client introuvable'], 404);
        }

        return response()->json($client);
    }

    /**
     * POST /api/clients
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'email' => 'required|email|max:150|unique:client,email',
            'telephone' => 'nullable|string|max:30',
            'identite' => 'required|string|max:50|unique:client,identite',
            'preferences' => 'nullable|string',
        ]);

        $client = Client::create($validated);

        return response()->json([
            'message' => 'Client créé avec succès',
            'client' => $client->fresh(),
        ], 201);
    }

    /**
     * PUT /api/clients/{idClient}
     */
    public function update(Request $request, int $idClient)
    {
        $client = Client::findOrFail($idClient);

        $validated = $request->validate([
            'nom' => 'sometimes|string|max:100',
            'prenom' => 'sometimes|string|max:100',
            'email' => 'sometimes|email|max:150|unique:client,email,' . $idClient . ',idClient',
            'telephone' => 'sometimes|nullable|string|max:30',
            'identite' => 'sometimes|string|max:50|unique:client,identite,' . $idClient . ',idClient',
            'preferences' => 'sometimes|nullable|string',
        ]);

        $client->update($validated);

        return response()->json([
            'message' => 'Client mis à jour',
            'client' => $client->fresh(),
        ]);
    }

    /**
     * DELETE /api/clients/{idClient}
     */
    public function destroy(int $idClient)
    {
        $client = Client::findOrFail($idClient);
        $client->delete();

        return response()->json(['message' => 'Client supprimé']);
    }
}