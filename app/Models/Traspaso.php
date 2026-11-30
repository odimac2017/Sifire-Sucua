<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Traspaso extends Model
{
    /** @use HasFactory<\Database\Factories\PuestoFactory> */
    use HasFactory;

    protected $fillable = [
        'cliente_id',
        'actividad_economica_id',        
        'user_traspaso_id',
        'fecha_traspaso'
    ];
}
