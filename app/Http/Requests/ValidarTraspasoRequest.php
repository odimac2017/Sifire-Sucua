<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ValidarTraspasoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'cliente_id' => ['required','exists:clientes,id'],       
            'actividad_economica_id' => ['required','exists:actividades_economicas,id'],        
            'fecha_traspaso' => ['required', 'date', 'after_or_equal:today'],
        ];
    }

    public function attributes(): array
    {
        return [
            'cliente_id' => 'nuevo propietario',
            'fecha_traspaso' => 'fecha de vigencia del traspaso',
        ];
    }
}
