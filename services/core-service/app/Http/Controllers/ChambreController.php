<?php
namespace App\Http\Controllers;

use App\Models\Chambre;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ChambreController extends Controller
{
    /**
     * GET /api/chambres
     * Filtres optionnels : ?disponible=1&type=simple
     */
    public function index(Request $request)
    {
        $query = Chambre::query();

        if ($request->filled('disponible')) {
            $query->where('disponibilite', $request->boolean('disponible'));
        }

        if ($request->filled('type')) {
            $query->where('typeChambre', 'LIKE', '%' . $request->type . '%');
        }

        return response()->json($query->orderBy('numeroChambre')->get());
    }

    /**
     * GET /api/chambres/{numero}
     */
    public function show(int $numero)
    {
        $chambre = Chambre::findOrFail($numero);
        return response()->json($chambre);
    }

    /**
     * POST /api/chambres
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'numeroChambre' => 'required|integer|min:1|unique:chambre,numeroChambre',
            'typeChambre' => 'required|string|max:50',
            'capacite' => 'required|integer|min:0',
            'tarif' => 'required|numeric|min:0',
            'caracteristiques' => 'nullable|string',
            'disponibilite' => 'sometimes|boolean',
        ]);

        // Valeur par défaut : disponible
        $validated['disponibilite'] = $validated['disponibilite'] ?? true;

        $chambre = Chambre::create($validated);

        return response()->json([
            'message' => 'Chambre ajoutée avec succès',
            'chambre' => $chambre,
        ], 201);
    }

    /**
     * PUT /api/chambres/{numero}
     * Mise à jour partielle : seuls les champs envoyés sont modifiés
     * (équivalent du COALESCE dans le monolithe)
     */
    public function update(Request $request, int $numero)
    {
        $chambre = Chambre::findOrFail($numero);

        $validated = $request->validate([
            'typeChambre' => 'sometimes|string|max:50',
            'capacite' => 'sometimes|integer|min:0',
            'tarif' => 'sometimes|numeric|min:0',
            'caracteristiques' => 'sometimes|nullable|string',
            'disponibilite' => 'sometimes|boolean',
        ]);

        $chambre->update($validated);

        return response()->json([
            'message' => 'Chambre mise à jour avec succès',
            'chambre' => $chambre->fresh(),
        ]);
    }

    /**
     * DELETE /api/chambres/{numero}
     */
    public function destroy(int $numero)
    {
        $chambre = Chambre::findOrFail($numero);
        $chambre->delete();

        return response()->json([
            'message' => 'Chambre supprimée avec succès',
        ]);
    }
}