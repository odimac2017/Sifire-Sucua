<!DOCTYPE>
<html>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Comprobante de Visto Bueno de Planos #{{ $permisoFuncionamiento->numero_formateado }}</title>
    <style>   
        @page {
            margin-top: 1em;
            margin-left: 1em;
            margin-right: 1em;
            margin-bottom: 0em;
        }

        body{
            font-family: sans-serif;
            line-height : 18px;
        }
    </style>
    <body>
        <section>
            <div style="position:absolute; text-align: center; font-size:9px; top:-8; width: 100%;">
                <p style="line-height:10px;"><b>{{$institucion->razon_social}}</b></p>
                <p style="line-height:0px;"><b>Dirección:</b> {{$institucion->direccion}}</p>
                <p style="line-height:0px;"><b>Teléfonos:</b> {{$institucion->telefonos}}</p>
            </div>
            <div style="position:absolute; font-size:9px; top:28; width: 100%;">
                <p style="line-height: normal; text-align: center;"><b>COMPROBANTE DE VISTO BUENO DE PLANOS<br>No. {{$permisoFuncionamiento->numero_formateado}}</b></p>
                <p style="line-height: normal;"><b>CC/RUC:</b><br>{{$permisoFuncionamiento->procesoPermiso->cliente->documento}}</p>
                <p style="line-height: normal; margin-top:-7px;"><b>Nombre del proyecto:</b><br>{{$permisoFuncionamiento->procesoPermiso->actividadEconomica->e_nombre_comercial}}</p>
                <p style="line-height: normal; margin-top:-7px;"><b>Dirección:</b><br>{{$permisoFuncionamiento->procesoPermiso->actividadEconomica->e_direccion}}</p>
                <p style="line-height: normal; margin-top:-7px;"><b>Fecha:</b><br>{{ strtoupper(\Carbon\Carbon::parse($permisoFuncionamiento->fecha_expedicion)->translatedFormat('d \\d\\e F \\d\\e Y')) }}</p>                
                <p style="line-height: normal; margin-top:-7px;"><b>Valor a cancelar:</b></p>
                <p style="line-height: normal; margin-top:-10px; text-align: center; font-size: 12px;"><b>US. $ {{ $permisoFuncionamiento->valor_total }}</b></p>
                <p style="line-height: normal; margin-top:-8px; text-align: left;"><b>SUBLÍNEA: 130112 PERMISOS</b></p>
                @if ($permisoFuncionamiento->observaciones != null)
                    <p style="line-height: normal; margin-top:-7px;"><b>Observaciones:</b><br>{{$permisoFuncionamiento->observaciones}}</p>
                @endif
                <p style="line-height: normal; margin-top:25px;">.................................................<br>{{ ucwords(mb_strtolower($permisoFuncionamiento->procesoPermiso->cliente->nombre)) }}</p>
                <p style="line-height: normal; margin-top:-20px; text-align: right;"><b>({{$permisoFuncionamiento->procesoPermiso->cliente->archivo_fisico}})</b></p>
                <p style="line-height: normal; margin-top:20px;">.................................................<br>{{ ucwords(mb_strtolower($institucion->razon_social)) }}</p>
                <p style="line-height: normal; margin-top:-7px; text-align: right;">{{Carbon\Carbon::now()}}</p>
            </div>
        </section>
    </body>
</html>