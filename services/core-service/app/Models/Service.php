<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $table = 'service';
    protected $primaryKey = 'idService';
    public $incrementing = true;
    public $timestamps = false; // Pas de created_at/updated_at dans votre table

    protected $fillable = [
        'nomService',
        'description',
        'tarif',
    ];

    protected $casts = [
        'idService' => 'integer',
        'tarif' => 'decimal:2',
    ];
}
