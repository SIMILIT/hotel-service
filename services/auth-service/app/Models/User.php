<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // <-- On utilise Sanctum

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'utilisateur';
    protected $primaryKey = 'idUtilisateur';
    protected $authPasswordName = 'motDePasse';
    public $timestamps = false;

    protected $fillable = [
        'nomUtilisateur',
        'role',
        'motDePasse',
    ];

    protected $hidden = [
        'motDePasse',
    ];
}