<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UtilisateurController extends Controller
{
    private const ROLES = ['Administrateur', "R\u{00e9}ceptionniste"];

    public function index()
    {
        return response()->json(User::orderBy('idUtilisateur')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nomUtilisateur' => 'required|string|max:100|unique:utilisateur,nomUtilisateur',
            'role'           => ['required', Rule::in(self::ROLES)],
            'motDePasse'     => 'required|string|min:6',
        ]);
        $data['motDePasse'] = Hash::make($data['motDePasse']);

        return response()->json(User::create($data), 201);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $data = $request->validate([
            'nomUtilisateur' => ['required', 'string', 'max:100',
                Rule::unique('utilisateur', 'nomUtilisateur')->ignore($user->idUtilisateur, 'idUtilisateur')],
            'role'           => ['required', Rule::in(self::ROLES)],
            'motDePasse'     => 'nullable|string|min:6',
        ]);

        if (empty($data['motDePasse'])) {
            unset($data['motDePasse']);
        } else {
            $data['motDePasse'] = Hash::make($data['motDePasse']);
        }

        $user->update($data);
        return response()->json($user);
    }

    public function destroy(Request $request, $id)
    {
        if ((int) $id === (int) $request->user()->idUtilisateur) {
            return response()->json(['error' => 'Vous ne pouvez pas supprimer votre propre compte'], 422);
        }

        User::findOrFail($id)->delete();
        return response()->json(['message' => "Utilisateur supprim\u{00e9}"]);
    }
}