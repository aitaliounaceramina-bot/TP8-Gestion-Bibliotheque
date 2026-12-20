<?php

namespace App\Http\Controllers;

use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    // Afficher tous les livres
    public function index()
    {
        $livres = Livre::select(
            'id',
            'titre',
            'auteur',
            'prix',
            'quantite'
        )->get();

        return response()->json(
            $livres,
            200,
            [],
            JSON_UNESCAPED_UNICODE
        );
    }

    // Consulter un livre par ID
    public function show($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        return response()->json(
            $livre,
            200,
            [],
            JSON_UNESCAPED_UNICODE
        );
    }

    // Ajouter un nouveau livre
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0'
        ]);

        $livre = Livre::create($validated);

        return response()->json([
            'message' => 'Livre ajouté avec succès',
            'livre' => $livre
        ], 201, [], JSON_UNESCAPED_UNICODE);
    }

    // Modification complète ou partielle d'un livre
   
public function update(Request $request, $id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    if ($request->isMethod('PUT')) {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0'
        ]);
    } else {
        $validated = $request->validate([
            'titre' => 'sometimes|required|string|max:255',
            'auteur' => 'sometimes|required|string|max:150',
            'prix' => 'sometimes|required|numeric|min:0',
            'quantite' => 'sometimes|required|integer|min:0'
        ]);
    }

    $livre->update($validated);

    return response()->json([
        'message' => 'Livre modifié avec succès',
        'livre' => $livre
    ], 200, [], JSON_UNESCAPED_UNICODE);
}


    // Supprimer un livre
    public function destroy($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        $livre->delete();

        return response()->json([
            'message' => 'Livre supprimé avec succès'
        ], 200, [], JSON_UNESCAPED_UNICODE);
    }
}
