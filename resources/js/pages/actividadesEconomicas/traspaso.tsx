import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Button } from "@/components/ui/button";
import { BuildingIcon, CarIcon, Home, IdCard, Mail, MapPin, Phone, SaveIcon, SearchIcon, TriangleAlertIcon, Undo2Icon, User2Icon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import dayjs from 'dayjs';
import axios from 'axios';
import DateField from '@/components/form/DateField';
import ConfirmDialog from '@/components/form/ConfirmDialog';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Traspaso',
        href: '/actividadeseconomicas',
    },
];

interface Parroquia {
    id: number;
    nombre: string;
}

interface Cliente {
    id: number,
    documento: string,
    nombre: string,
    parroquia?: Parroquia;
    direccion: string,
    telefonos: string,
    email: string,
}

interface NuevoCliente {
    id: number,
    documento: string,
    nombre: string,
    parroquia?: Parroquia;
    direccion: string,
    telefonos: string,
    email: string,
}

interface ActividadEconomica {
    id: number;
    tipo_actividad: string;
    e_nombre_comercial: string;
    e_actividad_principal: string;
    parroquia?: Parroquia;
    e_direccion: string;
    v_placa: string;
    v_marca: string;
    v_tipo: string;
    v_clase: string;
    v_color: string;
    fecha_inicio: string;
}

interface FormData {
    cliente_id: number | null;
    actividad_economica_id: number | null;
    fecha_traspaso: string;
    search: string;
    searchCliente: string;
}

interface Props {
    actividadEconomica: ActividadEconomica;
    cliente: Cliente;
    nuevoCliente: NuevoCliente | null;
    filters: {
        search: string;
        searchCliente: string;
    };
}

export default function Traspaso({actividadEconomica, cliente, nuevoCliente, filters}: Props) {

    const ES_ESTABLECIMIENTO = actividadEconomica.tipo_actividad === "E";

    const [filtersState, setFiltersState] = useState({
        search: filters.search || '',
        searchCliente: filters.searchCliente || '',
    });

    const [loadingSearch, setLoadingSearch] = useState(false);

    const applyFilters = (newFilters?: Partial<typeof filtersState>) => {
        const updated = { ...filtersState, ...newFilters };
    
        setFiltersState(updated);
    
        setLoadingSearch(true);
    
        router.get(`/traspasos/create/${actividadEconomica.id}`, updated, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setLoadingSearch(false),
        });
    };

    const { data, setData, post, processing, errors } = useForm<FormData>({
        cliente_id: nuevoCliente?.id ?? null,
        actividad_economica_id: actividadEconomica?.id ?? null,
        fecha_traspaso: dayjs().format("YYYY-MM-DD"),
        search: filters.search ?? '',
        searchCliente: filters.searchCliente ?? '',
    });

    useEffect(() => {
        if (nuevoCliente?.id) {
            setData("cliente_id", nuevoCliente.id);
        }
    }, [nuevoCliente]);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setTraspasoToConfirm(true);
    };

    const confirmarTraspaso = () => {
        setTraspasoToConfirm(false);
        post('/traspasos');
    };

    const [traspasoToConfirm, setTraspasoToConfirm] = useState(false);
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Traspaso" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">                
                <div className="border rounded-md bg-background shadow-sm p-4 text-[13px]">
                    <div className="flex justify-between items-start border-b pb-2 mb-3">
                        <div className="flex items-start gap-3 w-full">
                            <div className="flex-shrink-0 bg-gray-200 p-2 rounded-full">
                                <User2Icon className="w-8 h-8 text-gray-700" />
                            </div>
                            <div className="w-full">
                                <h1 className="text-lg font-semibold leading-tight">{cliente.nombre}</h1>
                                <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                    <IdCard className="h-3.5 w-3.5" />
                                    <span>Documento:</span>
                                    <span className="font-medium text-foreground">{cliente.documento}</span>
                                </div>
                            </div>
                        </div>
                        <div className="md:col-span-2 flex gap-2 justify-end">
                            <Button asChild size="sm" className="bg-slate-500 hover:bg-slate-700">
                                <Link 
                                    href={`/clientes/${cliente.id}`}
                                    data={{ search: filtersState.search }}
                                >
                                    <Undo2Icon /> Regresar
                                </Link>
                            </Button>  
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                        <Home className="h-3.5 w-3.5" />
                        <span>Dirección:</span>
                        <span className="font-medium text-foreground">{cliente.direccion}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-muted-foreground text-sm mt-2">
                        <div className="flex items-start gap-2">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Parroquia:</span>
                            <span className="font-medium text-foreground">{cliente.parroquia?.nombre}</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Phone className="h-3.5 w-3.5" />
                            <span>Teléfonos:</span>
                            <span className="font-medium text-foreground">{cliente.telefonos}</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Mail className="h-3.5 w-3.5" />
                            <span>Email:</span>
                            <span className="font-medium text-foreground">{cliente.email}</span>
                        </div>
                    </div>
                </div>
                <div className="border rounded-md bg-background shadow-sm p-4 text-[13px]">
                    <div className="flex justify-between items-start border-b pb-2 mb-3">
                        <div>
                            {ES_ESTABLECIMIENTO ? (
                                <>  
                                    <div className="flex items-start gap-3 w-full">
                                        <div className="flex-shrink-0 bg-gray-200 p-2 rounded-full">
                                            <BuildingIcon className="w-8 h-8 text-gray-700" />
                                        </div>
                                        <div className="w-full">
                                            <h1 className="text-lg font-semibold leading-tight">{actividadEconomica.e_nombre_comercial}</h1>
                                            <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                                {actividadEconomica.e_actividad_principal}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>  
                                    <div className="flex items-start gap-3 w-full">
                                        <div className="flex-shrink-0 bg-gray-200 p-2 rounded-full">
                                            <CarIcon className="w-8 h-8 text-gray-700" />
                                        </div>
                                        <div className="w-full">
                                            <h1 className="text-lg font-semibold leading-tight">{actividadEconomica.v_placa}</h1>
                                            <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                                {actividadEconomica.v_marca} {actividadEconomica.v_tipo} {actividadEconomica.v_clase} {actividadEconomica.v_color}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>                        
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-muted-foreground text-sm mt-2">
                        <div className="flex items-start gap-2 md:col-span-2">
                            <Home className="h-3.5 w-3.5" />
                            <span>Dirección:</span>
                            <span className="font-medium text-foreground">{actividadEconomica.e_direccion}</span>
                        </div>                    
                        <div className="flex items-start gap-2 md:col-span-1">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Parroquia:</span>
                            <span className="font-medium text-foreground">{actividadEconomica.parroquia?.nombre}</span>
                        </div>                        
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t justify-end pt-4">
                    <div className="md:col-start-2">
                        <div className="flex items-start gap-3">
                            <div className="flex-1">
                                <div className="relative">
                                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                    <Input
                                        type="text"
                                        className="pl-10"
                                        placeholder="Ingrese el documento del nuevo propietario"
                                        value={filtersState.searchCliente}
                                        onChange={(e) =>
                                            setFiltersState(prev => ({ ...prev, searchCliente: e.target.value }))
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                applyFilters();
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                            <Button
                                disabled={loadingSearch}
                                type="button"
                                onClick={() => applyFilters()}
                            >
                                {loadingSearch ? <Spinner /> : <SearchIcon />}
                                Buscar
                            </Button>
                        </div>
                    </div>
                </div>
                {loadingSearch ? (
                    <div className="flex justify-center mt-6">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Spinner className="h-4 w-4" />
                            <span>Buscando cliente...</span>
                        </div>
                    </div>
                ) : nuevoCliente?.id ? (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            setTraspasoToConfirm(true);
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1">
                            <h3 className="text-sm font-semibold tracking-tight">
                                Información del traspaso
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Datos del nuevo propietario y fecha de vigencia del traspaso.
                            </p>
                        </div>
                        <div className="border rounded-md bg-background shadow-sm p-4 text-[13px]">
                            <div className="flex justify-between items-start border-b pb-2 mb-3">
                                <div className="flex items-start gap-3 w-full">
                                    <div className="flex-shrink-0 bg-gray-200 p-2 rounded-full">
                                        <User2Icon className="w-8 h-8 text-gray-700" />
                                    </div>
                                    <div className="w-full">
                                        <h1 className="text-lg font-semibold leading-tight">
                                            {nuevoCliente.nombre}
                                        </h1>

                                        <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                            <IdCard className="h-3.5 w-3.5" />
                                            <span>Documento:</span>
                                            <span className="font-medium text-foreground">
                                                {nuevoCliente.documento}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                <Home className="h-3.5 w-3.5" />
                                <span>Dirección:</span>
                                <span className="font-medium text-foreground">{nuevoCliente.direccion}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-muted-foreground text-sm mt-2">
                                <div className="flex items-start gap-2">
                                    <MapPin className="h-3.5 w-3.5" />
                                    <span>Parroquia:</span>
                                    <span className="font-medium text-foreground">{nuevoCliente.parroquia?.nombre}</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Phone className="h-3.5 w-3.5" />
                                    <span>Teléfonos:</span>
                                    <span className="font-medium text-foreground">{nuevoCliente.telefonos}</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Mail className="h-3.5 w-3.5" />
                                    <span>Email:</span>
                                    <span className="font-medium text-foreground">{nuevoCliente.email}</span>
                                </div>
                            </div>
                        </div>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-3 items-start'>
                            <div className="grid w-full gap-3">
                                <DateField
                                    label="Fecha de vigencia del traspaso"
                                    value={data.fecha_traspaso ?? undefined}
                                    onChange={(value) => setData("fecha_traspaso", value)}
                                    error={errors.fecha_traspaso}
                                    disableFuture                                
                                />
                            </div>                              
                        </div>
                        <div className="flex gap-2">
                            <Button disabled={processing} type='submit' size="sm" className='cursor-pointer'>
                                {!processing && <SaveIcon />} {processing && <Spinner />} Crear traspaso
                            </Button>
                            <Button asChild size="sm" className="bg-slate-500 hover:bg-slate-700">
                                <Link 
                                    href={`/clientes/${cliente.id}`}
                                    data={{ search: filtersState.search }}
                                >
                                    <Undo2Icon /> Regresar
                                </Link>
                            </Button>   
                        </div> 
                    </form>
                ) : filters.searchCliente?.trim() !== '' ? (
                    <div className="flex justify-center my-6">
                        <Alert className="w-full sm:w-1/2 lg:w-1/2 bg-destructive/10 text-destructive border-none">
                            <TriangleAlertIcon className="h-4 w-4" />
                            <AlertTitle>No existen resultados</AlertTitle>
                            <AlertDescription className="text-destructive/80">
                                No se encontró ningún cliente con ese documento. Por favor intente de nuevo.
                            </AlertDescription>
                        </Alert>
                    </div>
                ) : (
                    <div className="flex justify-center mt-6">
                        <div className="flex items-center gap-3 border rounded-md bg-muted/30 shadow-sm p-4 text-sm text-muted-foreground w-full sm:w-1/2 lg:w-1/2">
                            <div className="flex-shrink-0 bg-gray-200 p-2 rounded-full">
                                <SearchIcon className="w-5 h-5 text-gray-700" />
                            </div>
                            <div>
                                <p className="font-medium text-foreground">Busque un cliente</p>
                                <p className="text-muted-foreground">Ingrese el documento del cliente para iniciar la búsqueda.</p>
                            </div>
                        </div>
                    </div>             
                )}
            </div>

            <ConfirmDialog
                open={traspasoToConfirm}
                onOpenChange={setTraspasoToConfirm}
                title="¿Está seguro?"
                description="Una vez realizado el traspaso no se puede revertir."
                confirmText="Confirmar"
                cancelText="Cancelar"
                variant="confirm"
                onConfirm={confirmarTraspaso}
            />
        </AppLayout>
    )
}
