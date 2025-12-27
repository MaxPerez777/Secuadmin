"use client";

import { Persona } from "@/types/persona";
import { Usuario } from "@/types/usuarios";
import { Sistema } from "@/types/sistemas";
import { Empresa } from "@/types/empresas";
import { EmpresaSistema } from "@/types/empresaSistema";
import { usuarioSistema } from "@/types/usuarioSistema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Settings, Plus, Key, Building2, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { useEffect, useState, useCallback, useRef } from "react";
import { getSistemas } from "@/services/apiSistema";
import { getEmpresas } from "@/services/apiEmpresa";
import { getEmpresaSistemas } from "@/services/apiEmpresaSistema";
import { getUsuarioSistemas, createUsuarioSistema, deleteUsuarioSistema } from "@/services/apiUsuarioSistema";
import { useAlert } from "@/contexts/AlertContext";
import UsuarioSistemaForm from "./UsuarioSistemaForm";

interface AccesosSistemasProps {
    persona?: Persona | null;
    usuario?: Usuario | null;
}

export default function AccesosSistemas({ persona, usuario }: AccesosSistemasProps) {
    const [sistemas, setSistemas] = useState<Sistema[]>([]);
    const [empresas, setEmpresas] = useState<Empresa[]>([]);
    const [empresaSistemas, setEmpresaSistemas] = useState<EmpresaSistema[]>([]);
    const [usuarioSistemas, setUsuarioSistemas] = useState<usuarioSistema[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [showAssignForm, setShowAssignForm] = useState(false);

    const isRefreshing = useRef(false);
    const { showSuccess, showError } = useAlert();

    const refreshList = useCallback(() => {
        if (isRefreshing.current) return;
        isRefreshing.current = true;
        setTimeout(() => {
            setRefreshTrigger((prev) => prev + 1);
            isRefreshing.current = false;
        }, 500);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const [sistemasData, empresasData, empresaSistemasData] = await Promise.all([
                    getSistemas(),
                    getEmpresas(),
                    getEmpresaSistemas(),
                ]);
                setSistemas(sistemasData.data || []);
                setEmpresas(empresasData.data || []);
                setEmpresaSistemas(empresaSistemasData.data || []);
                
                // Cargar sistemas asignados al usuario
                if (usuario) {
                    const usuarioSistemasData = await getUsuarioSistemas();
                    // Filtrar solo los sistemas asignados a este usuario
                    const sistemasDelUsuario = usuarioSistemasData.data?.filter(us => us.idUsuario === usuario.idUsuario) || [];
                    setUsuarioSistemas(sistemasDelUsuario);
                }
            } catch (error) {
                console.error("Error al cargar datos:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [refreshTrigger, usuario?.idUsuario]);

    const getEmpresaSistema = (idSistema: number): string => {
        if (!empresaSistemas?.length) return 'Cargando...';
        if (!empresas?.length) return 'Cargando...';
        if (!sistemas.some(s => s.idSistema === idSistema)) return 'Sistema no encontrado';

        const relacion = empresaSistemas.find(rel => {
            const esActivo = rel.esActivo !== false;
            return rel.idSistema === idSistema && esActivo;
        });

        if (!relacion) return 'Sin empresa asignada';

        const empresa = empresas.find(e => e.idEmpresa === relacion.idEmpresa);
        return empresa?.razonSocial || 'Empresa no encontrada';
    };

    // Obtener IDs de sistemas asignados al usuario
    const sistemasAsignados = usuarioSistemas.map(us => us.idSistema);

    const handleAsignarSistema = () => {
        if (!usuario) return;
        setShowAssignForm(true);
    };

    const handleSistemaAsignado = () => {
        setShowAssignForm(false);
        refreshList();
    };

    const handleEliminarSistema = async (idSistema: number) => {
        if (!usuario) return;
        
        try {
            await deleteUsuarioSistema(usuario.idUsuario, idSistema);
            showSuccess('Sistema eliminado correctamente');
            refreshList();
        } catch (error: any) {
            console.error('Error eliminando sistema:', error);
            showError(error.message || 'Error al eliminar sistema');
        }
    };

    if (!usuario) {
        return (
            <div className="bg-white rounded-xl border border-gray-200/60 shadow-lg p-8">
                <h3 className="font-semibold text-[#313A71] mb-4 text-lg">Accesos a Sistemas</h3>
                <div className="text-gray-500 text-center py-8">
                    <Shield className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>La persona debe tener un usuario asignado para gestionar accesos a sistemas</p>
                </div>
            </div>
        );
    }

    const sistemasActivos = sistemas.filter(s => s.esActivo);

    if (isLoading) {
        return (
            <div className="bg-white rounded-xl border border-gray-200/60 shadow-lg p-8">
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Cargando sistemas...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200/60 shadow-lg p-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-bold text-[#313A71]">Accesos a Sistemas</h3>
                    <p className="text-sm text-gray-600">Gestión de accesos a sistemas para {persona?.nombre} {persona?.apellidoPaterno}</p>
                </div>
                <Button 
                    onClick={handleAsignarSistema}
                    className="bg-blue-dark hover:bg-navy flex items-center gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Asignar Sistema
                </Button>
            </div>

            {/* Resumen de accesos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-900">Total de accesos</p>
                            <p className="text-2xl font-bold text-blue-600">{sistemasAsignados.length}</p>
                        </div>
                        <Shield className="h-8 w-8 text-blue-500" />
                    </div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-green-900">Sistemas activos</p>
                            <p className="text-2xl font-bold text-green-600">{sistemasActivos.length}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-500" />
                    </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-orange-900">Estado del usuario</p>
                            <p className="text-lg font-bold text-orange-600">
                                {usuario.estaActivo ? 'Activo' : 'Inactivo'}
                            </p>
                        </div>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${usuario.estaActivo ? 'bg-green-500' : 'bg-red-500'}`}>
                            {usuario.estaActivo ? (
                                <CheckCircle className="h-5 w-5 text-white" />
                            ) : (
                                <XCircle className="h-5 w-5 text-white" />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Lista de sistemas en carrusel */}
            {sistemasAsignados.length > 0 ? (
                <div className="relative mt-3">
                    <div className="overflow-x-auto p-2">
                        <div className="flex gap-4 min-w-max">
                            {sistemasActivos.map((sistema) => {
                                const tieneAcceso = sistemasAsignados.includes(sistema.idSistema);
                                const nombreEmpresa = getEmpresaSistema(sistema.idSistema);
                                
                                // Solo mostrar si el usuario tiene acceso a este sistema
                                if (!tieneAcceso) return null;
                                
                                return (
                                    <Card key={sistema.idSistema} className="overflow-hidden hover:shadow-lg transition w-80 shrink-0 flex flex-col ring-2 ring-blue-500">
                                        <div className="relative h-48 bg-gray-100 shrink-0">
                                            <img
                                                src={sistema.imgSistema || 'https://cdn-icons-png.flaticon.com/128/4888/4888401.png'}
                                                alt={sistema.nombre}
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute top-2 right-2">
                                                <Badge className="bg-green-500 text-white">
                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                    Asignado
                                                </Badge>
                                            </div>
                                        </div>
                                        <CardContent className="p-4">
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <h4 className="font-semibold text-gray-800">{sistema.nombre}</h4>
                                                    <p className="text-sm text-gray-600">{nombreEmpresa}</p>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-600 line-clamp-2 text-left flex-1">
                                                {sistema.descripcion || 'Sin descripción'}
                                            </p>
                                            <div className="flex justify-between items-center pt-2 border-t text-xs">
                                                <span className="text-gray-500">v{sistema.version || '1.0.0'}</span>
                                                <span className={`px-2 py-1 rounded-full ${sistema.esActivo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {sistema.esActivo ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </div>
                                            <div className="flex gap-2 pt-2 mt-auto">
                                                <Button variant="outline" size="sm" className="flex-1 text-gray-700">
                                                    <Key className="h-4 w-4 mr-1" />
                                                    Permisos
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    onClick={() => handleEliminarSistema(sistema.idSistema)}
                                                    size="sm"
                                                    className="flex-1 text-gray-700 hover:text-gray-900 cursor-pointer">
                                                    <XCircle className="h-4 w-4 mr-1" />
                                                    Revocar
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </div>
            ) : null}

            {/* Mensaje si no hay sistemas asignados */}
            {sistemasAsignados.length === 0 && (
                <div className="text-center py-12 flex flex-col items-center space-y-3 bg-white rounded-lg p-8 mt-3">
                    <Shield className="w-24 h-24 text-gray-400" />
                    <p className="text-gray-500">Este usuario aún no tiene sistemas asignados.</p>
                    <Button 
                        onClick={() => setShowAssignForm(true)}
                        className="bg-[#313A71] hover:bg-[#10174B] text-white"
                    >
                        Asignar Primer Sistema
                    </Button>
                </div>
            )}

            {/* Mensaje si no hay sistemas */}
            {sistemasActivos.length === 0 && (
                <div className="text-center py-12 flex flex-col items-center space-y-3 bg-white rounded-lg p-8">
                    <Shield className="w-24 h-24 text-gray-400" />
                    <p className="text-gray-500">No hay sistemas activos disponibles.</p>
                </div>
            )}

            {/* Modal para asignar sistema */}
            {showAssignForm && usuario && (
                <UsuarioSistemaForm
                    idUsuario={usuario.idUsuario}
                    usuario={usuario}
                    onSistemaAsignado={handleSistemaAsignado}
                    onCancel={() => setShowAssignForm(false)}
                />
            )}
        </div>
    );
}
