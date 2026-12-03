<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    protected $table = 'client';
    protected $primaryKey = 'idClient';
    public $timestamps = false; // dateEnregistrement est géré par la DB

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'identite',
        'preferences',
    ];

    // pointsFidelite et nbSejours volontairement absents de $fillable
    // → Ils sont gérés par le système (admin via PUT dédié + RabbitMQ)

    protected $casts = [
        'idClient' => 'integer',
        'dateEnregistrement' => 'datetime',
        'pointsFidelite' => 'integer',
        'nbSejours' => 'integer',
    ];
}