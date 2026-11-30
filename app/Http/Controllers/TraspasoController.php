<?php

namespace App\Http\Controllers;

use App\Models\Traspaso;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Requests\ValidarTraspasoRequest;
use App\Models\ActividadEconomica;
use App\Models\Cliente;
use App\Models\Notificacion;
use App\Models\ProcesoPermiso;
use App\Models\SolicitudInspeccion;
use Illuminate\Support\Facades\Auth;

class TraspasoController extends Controller
{
    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request, $actividadEconomicaId)
    {   
        // Obtener actividad económica original
        $actividadEconomica = ActividadEconomica::with([
            'parroquia:id,nombre'
        ])->findOrFail($actividadEconomicaId);

        // Obtener propietario actual
        $cliente = Cliente::with([
            'parroquia:id,nombre'
        ])->findOrFail($actividadEconomica->cliente_id);

        $searchCliente = trim($request->input('searchCliente', ''));

        $nuevoCliente = null;        

        if ($searchCliente) {

            $nuevoCliente = Cliente::with(['parroquia'])
                ->where('id', '<>', $cliente->id)
                ->where('documento', $searchCliente)
                ->first();
        }

        return inertia('actividadesEconomicas/traspaso', [
            'cliente' => $cliente,
            'actividadEconomica' => $actividadEconomica,
            'nuevoCliente' => $nuevoCliente,
            'actividadEconomicaId' => $actividadEconomicaId,
            'filters' => [
                'search' => trim($request->input('search', '')),
                'searchCliente' => $searchCliente,
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ValidarTraspasoRequest $request)
    {       
        $validated = $request->validated();

        $actividadEconomica = ActividadEconomica::findOrFail($validated['actividad_economica_id']);

        $clienteId = $actividadEconomica->cliente_id;

        DB::transaction(function () use ($validated, $actividadEconomica) {

            $procesoPermiso = ProcesoPermiso::where('actividad_economica_id', $actividadEconomica->id)
                ->whereNull('finished_at')
                ->first();

            if ($procesoPermiso) {
                $solicitudInspeccion = SolicitudInspeccion::where('proceso_permiso_id', $procesoPermiso->id)
                    ->where('estado', 'GENERADO')
                    ->first();

                if ($solicitudInspeccion) {

                    // Eliminar solicitud
                    $solicitudInspeccion->delete();

                    // Eliminar proceso de permiso
                    $procesoPermiso->delete();

                } else {

                    Notificacion::where('proceso_permiso_id', $procesoPermiso->id)
                        ->where('estado', 'PROCESO')
                        ->update([
                            'fecha_cancela' => now(),
                            'motivo_cancela' => 'CAMBIO DE PROPIETARIO'
                        ]);
                    
                    ProcesoPermiso::where('id', $procesoPermiso->id)
                        ->update([
                            'motivo_cancela' => 'CAMBIO DE PROPIETARIO',
                            'finished_at' => now(),
                            'canceled_at' => now(),
                        ]);
                }
            }
    
            Traspaso::create([
                'cliente_id' => $actividadEconomica->cliente_id,
                'actividad_economica_id' => $actividadEconomica->id,
                'user_traspaso_id' => Auth::id(),
                'fecha_traspaso' => $validated['fecha_traspaso'],                
            ]);

            $actividadEconomica->update([
                    'cliente_id' => $validated['cliente_id']
                ]);
        });

        return redirect()->route('clientes.show', [
            'cliente' => $clienteId,
            'search' => trim($request->input('search', '')),
        ])->with('success', 'Traspaso realizado correctamente');
    }    
}
