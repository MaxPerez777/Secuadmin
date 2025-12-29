'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAlert } from '@/contexts/AlertContext';
import { getUsuarioOpciones, createUsuarioOpcion, updateUsuarioOpcion } from '@/services/apiUsuarioOpciones';
import { getEmpresaModuloOpciones } from '@/services/apiEmpresaModuloOpcion';
import { getOpcionesPorSistema } from '@/services/apiOpcionesPorSistema';
import { getModulos } from '@/services/apiModulos';
import { getDetallesUsuario, createDetalleUsuario } from '@/services/apiDetalleUsuario';
import { OpcionConModulo } from '@/services/apiOpcionesPorModulo';
import { UsuarioOpcion } from '@/types/usuarioOpciones';
import { Modulo } from '@/types/modulos';
import { Search } from 'lucide-react';

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { EmpresaModuloOpcion } from '@/types/empresaModuloOpcion';

// Esquema de validación para permisos
interface PermisoSchema {
    ver: boolean;
    crear: boolean;
    editar: boolean;
    eliminar: boolean;
}

interface PermisoConAsignacion {
    idOpcion: number;
    nombre: string;
    descripcion: string;
    idModulo: number;
    nombreModulo: string;
    permisos: PermisoSchema;
    asignadoPor?: string;
}

interface PermisosFormProps {
    idUsuario: number;
    idSistema: number;
    idModulo: number;
    usuario?: any;
    onPermisosActualizados?: () => void;
    onCancel?: () => void;
}

interface idEmpresaModuloOpcion {
    id: number;
    idOpcion: number;
}

export default function PermisosForm({ idUsuario, idSistema, usuario, onPermisosActualizados, onCancel }: PermisosFormProps) {
    const { showAlert } = useAlert();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loadingModulos, setLoadingModulos] = useState(true);
    const [permisosExistentes, setPermisosExistentes] = useState<Record<number, UsuarioOpcion>>({});
    const [permisosActuales, setPermisosActuales] = useState<Record<number, PermisoSchema>>({});
    const [terminoBusqueda, setTerminoBusqueda] = useState('');
    const [opcionesDelSistema, setOpcionesDelSistema] = useState<OpcionConModulo[]>([]);
    const [modulos, setModulos] = useState<Modulo[]>([]);

    const permisosIniciales: Record<number, PermisoSchema> = {};
    const [ empresaOpciones, setEmpresaOpciones ] = useState<EmpresaModuloOpcion[]>([]);

    // Cargar módulos del sistema y sus opciones
    useEffect(() => {
        const fetchData = async () => {
            try {

                setLoadingModulos(true);
                // Cargar todos los módulos disponibles
                const modulosResponse = await getModulos(1, 1000);
                setModulos(modulosResponse.data || []);
                
                // Obtener todas las opciones del sistema en una sola llamada
                const opciones = await getOpcionesPorSistema(idSistema);
                setOpcionesDelSistema(opciones);

                const empresaOpcionesData = await getEmpresaModuloOpciones();
                setEmpresaOpciones(empresaOpcionesData.data || []); 
                
                // Cargar permisos existentes del usuario
                const permisosResponse = await getUsuarioOpciones(idUsuario);
                const permisosMap: Record<number, UsuarioOpcion> = {};
                const formValues: Record<number, PermisoSchema> = {};

                permisosResponse.data?.forEach((permiso: any) => {
                    // Verificar si el permiso pertenece a alguna opción de nuestros módulos
                    const opcionId = permiso.idEmpresaModuloOpcion;

                    if (opcionId) {
                        permisosMap[opcionId] = permiso;
                        permisosIniciales[opcionId] = {
                            ver: Boolean(permiso.puedeVer),
                            crear: Boolean(permiso.puedeCrear),
                            editar: Boolean(permiso.puedeEditar),
                            eliminar: Boolean(permiso.puedeEliminar),
                        };
                    }
                });

                setPermisosExistentes(permisosMap);
                setPermisosActuales(permisosIniciales);
            } catch (error) {
                console.error('Error cargando datos:', error);
                showAlert('error', 'Error', 'Error al cargar los datos de permisos');
            } finally {
                setLoadingModulos(false);
            }
        };
        fetchData();
    }, [idUsuario, idSistema, showAlert ]);

    // Agrupar opciones por módulo para renderizado (sin useMemo complejo)
    const getPermisosAgrupados = () => {
        const modulosMap = new Map<number, PermisoConAsignacion[]>();
        
        opcionesDelSistema.forEach((opcion) => {
            const permisoExistente = permisosExistentes[opcion.idOpcion];
            const empresaOpcion = empresaOpciones?.find(eo => eo.idOpcion === opcion.idOpcion);

            // Si no hay idOpción válido, no procesamos esta opción
            if (!opcion.idOpcion) {
                console.warn('Opción sin idOpción válido:', opcion);
                return;
            }
            
            if (!empresaOpcion) {
                console.warn('No se encontró empresaOpcion para idOpcion:', opcion.idOpcion);
                return;
            }
            // Buscar el nombre real del módulo
            const moduloReal = modulos.find(m => m.modulos_id === opcion.idModulo);
            const nombreModulo = moduloReal?.nombre || `Módulo ${opcion.idModulo}`;
            
            // Obtener permisos actuales directamente del estado
            const permisosActualesOpcion = permisosActuales[opcion.idOpcion] || { 
                ver: false, 
                crear: false, 
                editar: false, 
                eliminar: false 
            };
            
            const permisoConAsignacion: PermisoConAsignacion = {
                idOpcion: opcion.idOpcion,
                nombre: opcion.nombre || `Opción ${opcion.idOpcion}`,
                descripcion: opcion.descripcion || `Descripción de opción ${opcion.idOpcion}`,
                idModulo: opcion.idModulo,
                nombreModulo: nombreModulo,
                permisos: { ...permisosActualesOpcion }, // Spread operator para copia simple
                asignadoPor: permisoExistente ? 'Ronald Richards' : 'Sin asignar'
            };
            
            if (!modulosMap.has(opcion.idModulo)) {
                modulosMap.set(opcion.idModulo, []);
            }
            modulosMap.get(opcion.idModulo)!.push(permisoConAsignacion);
        });
        return modulosMap;
    };

    // Filtrar permisos por término de búsqueda
    const getPermisosFiltrados = () => {
        if (!terminoBusqueda.trim()) {
            return getPermisosAgrupados();
        }
        
        const termino = terminoBusqueda.toLowerCase();
        const todosLosPermisos = getPermisosAgrupados();
        const filtrados = new Map<number, PermisoConAsignacion[]>();
        
        todosLosPermisos.forEach((permisos, idModulo) => {
            const permisosFiltradosModulo = permisos.filter(permiso =>
                permiso.nombre.toLowerCase().includes(termino) ||
                permiso.descripcion.toLowerCase().includes(termino) ||
                permiso.nombreModulo.toLowerCase().includes(termino)
            );
            
            if (permisosFiltradosModulo.length > 0) {
                filtrados.set(idModulo, permisosFiltradosModulo);
            }
        });
        
        return filtrados;
    };

    const onSubmit = async () => {
        setIsSubmitting(true);
        try {
            // Obtener el detalle del usuario para obtener el idDetalleUsuario
            const detallesResponse = await getDetallesUsuario(1, 1000);
            let detalleUsuario = detallesResponse.data?.find((detalle: any) => detalle.id_usuario === idUsuario);
            
            if (!detalleUsuario) {
                // Crear un detalle de usuario automáticamente si no existe
                const nuevoDetalle = {
                    id_usuario: idUsuario,
                    id_usuario_empresa: 0, // Valor temporal ya que el tipo lo requiere
                    fecha_inicio: new Date().toISOString(),
                    fecha_fin: null,
                    estado: true
                };
                
                try {
                    const response = await createDetalleUsuario(nuevoDetalle);
                    // Extraer el ID del detalle de usuario de la respuesta
                    if ((response as any).data) {
                        detalleUsuario = (response as any).data;
                    } else {
                        detalleUsuario = response;
                    }
                    
                    if (!detalleUsuario || !detalleUsuario.id) {
                        throw new Error('No se pudo obtener el ID del detalle de usuario creado');
                    }
                } catch (error: any) {
                    console.error('Error creando detalle de usuario:', error);
                    throw new Error('No se pudo crear el detalle de usuario. ' + (error.message || ''));
                }
            }
            
            // Procesar cada opción
            for (const [opcionId, permisos] of Object.entries(permisosActuales)) {
                const idOpcion = Number(opcionId);
                const permisoExistente = permisosExistentes[idOpcion];

                const permisoData = {
                    idDetalleUsuario: detalleUsuario.id, // Usar el ID del detalle de usuario
                    idEmpresaModuloOpcion: idOpcion,
                    puedeVer: permisos.ver,
                    puedeCrear: permisos.crear,
                    puedeEditar: permisos.editar,
                    puedeEliminar: permisos.eliminar,
                    asignadoPor: 1, // TODO: Obtener del usuario logueado
                };

                if (permisoExistente) {
                    // Actualizar permiso existente
                    await updateUsuarioOpcion(detalleUsuario.id, idOpcion, permisoData);
                } else {
                    // Crear nuevo permiso
                    await createUsuarioOpcion(permisoData);
                }
            }
            
            showAlert('success', 'Éxito', 'Permisos actualizados correctamente');
            onPermisosActualizados?.();
            onCancel?.();
        } catch (error: any) {
            console.error('Error actualizando permisos:', error);
            showAlert('error', 'Error', error.message || 'Error al actualizar permisos');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePermisoChange = (opcionId: number, campo: keyof PermisoSchema, valor: boolean) => {
        setPermisosActuales(prev => {
            const nuevoEstado = {
                ...prev,
                [opcionId]: {
                    ...prev[opcionId] || { ver: false, crear: false, editar: false, eliminar: false },
                    [campo]: valor
                }
            };
            return nuevoEstado;
        });
    };

    if (loadingModulos) {
        return (
            <Dialog open={true} onOpenChange={(open) => !open && onCancel?.()}>
                <DialogContent className="w-full md:min-w-[800px] max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={true} onOpenChange={(open) => !open && onCancel?.()}>
            <DialogContent className="w-full md:min-w-[1200px] max-h-[90vh] overflow-y-auto p-0">
                {/* Header del modal */}
                <div className="border-b border-gray-200 bg-white p-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-[#1e3a8a]">Permisos de Usuarios</h1>
                        <div className="relative w-80">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Buscar permisos..."
                                value={terminoBusqueda}
                                onChange={(e) => setTerminoBusqueda(e.target.value)}
                                className="pl-10 border-gray-300 focus:border-blue-600 focus:ring-blue-600"
                            />
                        </div>
                    </div>
                    <div className="mt-4">
                        <p className="text-sm text-gray-600">
                            Usuario: <span className="font-semibold text-gray-900">{usuario?.username || 'N/A'}</span>
                        </p>
                    </div>
                </div>

                {/* Contenido principal */}
                <div className="flex-1 overflow-y-auto p-6">
                    {getPermisosFiltrados().size === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500">
                                {terminoBusqueda ? 'No se encontraron permisos que coincidan con la búsqueda.' : 'No hay permisos configurados.'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Array.from(getPermisosFiltrados().entries()).map(([idModulo, permisos]) => (
                                <div key={idModulo} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                    {/* Header del módulo */}
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                        <h2 className="text-lg font-semibold text-gray-900">{permisos[0]?.nombreModulo || `Módulo ${idModulo}`}</h2>
                                    </div>
                                    
                                    {/* Tabla de permisos */}
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 border-b border-gray-200">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Permisos de Módulos
                                                    </th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Puede Ver
                                                    </th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Puede Crear
                                                    </th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Puede Modificar
                                                    </th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Puede Eliminar
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Asignación
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {permisos.map((permiso) => (
                                                    <tr key={permiso.idOpcion} className="hover:bg-gray-50 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-900">
                                                                    {permiso.nombre}
                                                                </div>
                                                                <div className="text-sm text-gray-500">
                                                                    {permiso.descripcion}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <Checkbox
                                                                checked={permisosActuales[permiso.idOpcion]?.ver || false}
                                                                onCheckedChange={(checked) => handlePermisoChange(permiso.idOpcion, 'ver', checked as boolean)}
                                                                className="mx-auto data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <Checkbox
                                                                checked={permisosActuales[permiso.idOpcion]?.crear || false}
                                                                onCheckedChange={(checked) => handlePermisoChange(permiso.idOpcion, 'crear', checked as boolean)}
                                                                className="mx-auto data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <Checkbox
                                                                checked={permisosActuales[permiso.idOpcion]?.editar || false}
                                                                onCheckedChange={(checked) => handlePermisoChange(permiso.idOpcion, 'editar', checked as boolean)}
                                                                className="mx-auto data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <Checkbox
                                                                checked={permisosActuales[permiso.idOpcion]?.eliminar || false}
                                                                onCheckedChange={(checked) => handlePermisoChange(permiso.idOpcion, 'eliminar', checked as boolean)}
                                                                className="mx-auto data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-sm text-gray-900">
                                                                {permiso.asignadoPor}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer con botones */}
                <div className="border-t border-gray-200 bg-white px-6 py-4">
                    <div className="flex justify-end space-x-4">
                        <Button
                            type="button"
                            onClick={onCancel}
                            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            onClick={onSubmit}
                            disabled={isSubmitting}
                            className="px-6 py-2 border border-transparent rounded-md text-white bg-[#1e3a8a] hover:bg-[#1e40af] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Guardando...
                                </span>
                            ) : (
                                'Guardar Cambios'
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}