<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $table = 'reservation';
    protected $primaryKey = 'idReservation';
    public $timestamps = false; 

    protected $fillable = [
        'dateDebut', 'dateFin', 'etatReservation', 'idClient', 'numeroChambre'
    ];

    protected $casts = [
        'dateDebut' => 'date',
        'dateFin' => 'date',
    ];

    // Relation avec la chambre
    public function chambre()
    {
        return $this->belongsTo(Chambre::class, 'numeroChambre', 'numeroChambre');
    }

    // Relation avec les services affectés
    public function services()
    {
        return $this->hasMany(ServiceReservation::class, 'idReservation', 'idReservation');
    }
}