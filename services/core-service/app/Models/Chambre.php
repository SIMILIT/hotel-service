<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chambre extends Model
{
    protected $table = 'chambre';
    protected $primaryKey = 'numeroChambre';
    public $incrementing = false; // PK manuelle
    public $timestamps = false;    // Pas de created_at / updated_at

    protected $fillable = [
        'numeroChambre',
        'typeChambre',
        'capacite',
        'tarif',
        'caracteristiques',
        'disponibilite',
    ];

    protected $casts = [
        'numeroChambre' => 'integer',
        'capacite' => 'integer',
        'tarif' => 'decimal:2',
        'disponibilite' => 'boolean',
    ];
}