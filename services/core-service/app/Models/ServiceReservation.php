<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceReservation extends Model
{
    protected $table = 'service_reservation';
    protected $primaryKey = 'idServiceReservation';
    public $timestamps = false;

    protected $fillable = [
        'idService',
        'idReservation',
        'quantite',
        'montantTotal',
        'dateService',
    ];

    protected $casts = [
        'montantTotal' => 'decimal:2',
        'dateService' => 'datetime',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'idService', 'idService');
    }
}