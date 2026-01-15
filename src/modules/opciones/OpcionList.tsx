"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {getEmpresas} from "@/services/apiEmpresa";
import { getEmpresaSistemas } from "@/services/apiEmpresaSistema";
import { getEmpresaSistemaModulos } from "@/services/apiEmpresaSistemaModulo";
import { getSistemas } from "@/services/apiSistema";
import { getModulos } from "@/services/apiModulos";
import { getEmpresaModuloOpciones, createEmpresaModuloOpcion, updateEmpresaModuloOpcion, deleteEmpresaModuloOpcion } from "@/services/apiEmpresaModuloOpcion";
import { EmpresaModuloOpcion } from "@/types/empresaModuloOpcion";
import { Modulo } from "@/types/modulos";
import { Sistema } from "@/types/sistemas";
import { Empresa } from "@/types/empresas";
import {
  getOpciones,
  createOpcion,
  updateOpcion,
  deleteOpcion,
} from "@/services/apiOpciones";

import { OpcionFilters } from "./components/OpcionFilters";
import { OpcionCard } from "./OpcionCard";
import { OpcionAsignacionManager } from "./OpcionAsignacionManager";

import { Opcion } from "@/types/opciones";

export default function OpcionList() {
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [sistemas, setSistemas] = useState<any[]>([]);
  const [modulos, setModulos] = useState<any[]>([]);
  const [modulosParaAsignacion, setModulosParaAsignacion] = useState<any[]>([]);
  const [relaciones, setRelaciones] = useState<any[]>([]);
  const [opciones, setOpciones] = useState<Opcion[]>([]);

  const [empresa, setEmpresa] = useState("");
  const [sistema, setSistema] = useState("");
  const [modulo, setModulo] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("recientes");
  const [openManager, setOpenManager] = useState(false);
  const [opcionEditando, setCurrentOpcion] = useState<Opcion | null>(null);
  const [openAsignacionManager, setOpenAsignacionManager] = useState(false);
  
  // Estados para el diálogo de eliminación
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [opcionToDelete, setOpcionToDelete] = useState<Opcion | null>(null);
  
  const handleEmpresaChange = (idEmpresa: string) => {
    setEmpresa(idEmpresa);
    setSistema(""); 
    setModulo(""); 
  };
  const handleSistemaChange = (idSistema: string) => {
    setSistema(idSistema);
    setModulo(""); 
  };

  useEffect(() => {
    (async () => {
      const emp = await getEmpresas();
      const rel = await getEmpresaSistemas(1, 1000);
      setEmpresas(emp.data || []);
      setRelaciones(rel.data || []);
    })();
  }, []);

  useEffect(() => {
    if (!empresa) return;
    (async () => {
      const sis = await getSistemas();
      setSistemas(
        sis.data.filter((s: any) =>
          relaciones.some(
            (r) =>
              r.idEmpresa === Number(empresa) &&
              r.idSistema === s.idSistema
          )
        )
      );
    })();
  }, [empresa, relaciones]);

  useEffect(() => {
    if (!sistema) return;
    (async () => {
      try {
        console.log('Cargando módulos para el sistema:', sistema);
        
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        console.log('Relaciones módulos encontradas:', relacionesModulos.data);
        
        const todosModulos = await getModulos(1, 1000);
        console.log('Todos los módulos:', todosModulos.data);
        
        const modulosFiltrados = todosModulos.data.filter((m: any) =>
          relacionesModulos.data.some(
            (rel: any) =>
              rel.idSistema === Number(sistema) &&
              rel.idModulo === m.modulos_id &&
              rel.estado === 'ACTIVO'
          )
        ).map((m: any) =>({
          ...m,
          id_empresa_sistema_modulo: relacionesModulos.data.find(
            (rel: any) =>
              rel.idSistema === Number(sistema) &&
              rel.idModulo === m.modulos_id &&
              rel.estado === 'ACTIVO'
          )?.idEmpresaSistemaModulo
        }));
        
        console.log('Módulos filtrados:', modulosFiltrados);
        setModulos(modulosFiltrados);
      } catch (error) {
        console.error('Error al cargar módulos:', error);
        setModulos([]);
      }
    })();
  }, [sistema]);

  const [todasLasOpciones, setTodasLasOpciones] = useState<Opcion[]>([]);

  useEffect(() => {
    const cargarTodasLasOpciones = async () => {
      const res = await getOpciones(1, 1000);
      const opcionesMapeadas = (res.data || []).map((op: any) =>({
        idOpcion: op.id_opcion,
        nombre: op.nombre,
        descripcion: op.descripcion,
        icono: op.icono,
        esActivo: op.es_activo,
        createdAt: op.created_at,
        updatedAt: op.updated_at
      }));
      setTodasLasOpciones(opcionesMapeadas);
    };
    cargarTodasLasOpciones();
  }, []);
  
  useEffect(() => {
    const filtrarOpciones = async () => {
      setOpciones([]);
      
      if (!empresa || !sistema || !modulo) {
        return;
      }
      try {
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        
        const relacionModulo = relacionesModulos.data.find(rel => 
          rel.idEmpresa === Number(empresa) && 
          rel.idSistema === Number(sistema) &&
          rel.idModulo === Number(modulo) &&
          rel.estado === 'ACTIVO'
        );
        
        if (!relacionModulo) {
          return;
        }
        
        const relacionesOpciones = await getEmpresaModuloOpciones(1, 1000);
        
        const opcionesDeEsteModulo = relacionesOpciones.data.filter(rel => 
          rel.idEmpresaSistemaModulo === relacionModulo.idEmpresaSistemaModulo
        );
        
        const opcionesFiltradas = opcionesDeEsteModulo
          .filter((rel, index, self) => 
            self.findIndex(r => r.idOpcion === rel.idOpcion) === index
          )
          .map(rel => {
            const opcion = todasLasOpciones.find(op => op.idOpcion === rel.idOpcion);
            
            if (!opcion) {
              return {
                idOpcion: rel.idOpcion,
                nombre: rel.nombreAlias || `Opción ${rel.idOpcion}`,
                descripcion: `Descripción de la opción ${rel.idOpcion}`,
                icono: "box",
                esActivo: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              } as Opcion;
            }
            
            return opcion;
          })
          .filter(op => op !== undefined && op !== null);

        setOpciones(opcionesFiltradas);
      } catch (error) {
        console.error('Error al filtrar opciones:', error);
        setOpciones([]);
      }
    };
    filtrarOpciones();
  }, [empresa, sistema, modulo, todasLasOpciones]);

  const handleEdit = (opcion: Opcion) => {
    // Buscar la relación empresa-módulo-opción para esta opción
    const buscarRelacion = async () => {
      try {
        // 1. Traer todas las relaciones empresa-módulo-opción usando el servicio
        const responseRelaciones = await getEmpresaModuloOpciones(1, 1000);
        const relaciones = responseRelaciones.data || [];
        const relacion = relaciones.find((rel: any) => 
          rel.id_opcion === opcion.idOpcion
        );
        
        console.log('Relación encontrada:', relacion);
        
        // 2. Si hay relación, buscar también los datos del módulo
        let moduloRelacionado = null;
        let idEmpresaSistemaModulo = 0;
        
        if (relacion) {
          idEmpresaSistemaModulo = relacion.idEmpresaSistemaModulo;
          try {
            // Traer todos los empresa-sistema-módulo para encontrar el módulo
            const responseModulos = await getEmpresaSistemaModulos(1, 1000);
            const empresaSistemaModulo = responseModulos.data?.find((m: any) => 
              m.idEmpresaSistemaModulo === relacion.idEmpresaSistemaModulo
            );
            
            if (empresaSistemaModulo) {
              // Traer todos los módulos para encontrar el nombre
              const responseTodosModulos = await getModulos(1, 1000);
              moduloRelacionado = responseTodosModulos.data?.find((mod: any) => 
                mod.modulos_id === empresaSistemaModulo.idModulo
              );
            }
            
            console.log('Módulo relacionado:', moduloRelacionado);
          } catch (error) {
            console.error('Error al buscar módulo relacionado:', error);
          }
        } else {
          console.log('⚠️ No hay relación para esta opción, se usará el módulo actual de los filtros');
          // Si no hay relación, usar el módulo seleccionado en los filtros
          const moduloActual = modulos.find(m => String(m.modulos_id) === modulo);
          if (moduloActual) {
            idEmpresaSistemaModulo = moduloActual.id_empresa_sistema_modulo;
            moduloRelacionado = moduloActual;
          }
        }
        
        // 3. Preparar datos para el formulario
        const opcionConRelacion = {
          ...opcion,
          id_empresa_sistema_modulo: idEmpresaSistemaModulo,
          nombre_alias: relacion?.nombreAlias || opcion.nombre,
          ruta: relacion?.ruta || "",
          moduloNombre: moduloRelacionado?.nombre || "No asignado"
        };
        
        console.log('Opción con relación completa:', opcionConRelacion);
        
        setCurrentOpcion(opcionConRelacion);
        setOpenAsignacionManager(true);
      } catch (error) {
        console.error('Error al buscar relación:', error);
        // Si hay error, abrir el formulario sin datos de asignación
        setCurrentOpcion(opcion);
        setOpenAsignacionManager(true);
      }
    };
    
    buscarRelacion();
  };

  const handleOpenAsignacionManager = () => {
    // Obtener TODOS los módulos disponibles para el formulario de asignación
    const modulosParaAsignacion = async () => {
      if (!sistema) return [];
      
      try {
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        const todosModulos = await getModulos(1, 1000);
        
        const modulosDisponibles = todosModulos.data.filter((m: any) =>
          relacionesModulos.data.some(
            (rel: any) =>
              rel.idSistema === Number(sistema) &&
              rel.idModulo === m.modulos_id &&
              rel.estado === 'ACTIVO'
          )
        ).map((m: any) =>({
          ...m,
          id_empresa_sistema_modulo: relacionesModulos.data.find(
            (rel: any) =>
              rel.idSistema === Number(sistema) &&
              rel.idModulo === m.modulos_id &&
              rel.estado === 'ACTIVO'
          )?.idEmpresaSistemaModulo
        }));
        
        console.log('Módulos para asignación:', modulosDisponibles);
        return modulosDisponibles;
      } catch (error) {
        console.error('Error al cargar módulos para asignación:', error);
        return [];
      }
    };

    // Abrir el modal y cargar los módulos disponibles
    modulosParaAsignacion().then(modulosDisponibles => {
      setModulosParaAsignacion(modulosDisponibles);
      
      // Obtener el módulo actual para preseleccionar
      const moduloActual = modulos.find(m => String(m.modulos_id) === modulo);
      const moduloPreseleccionado = moduloActual?.id_empresa_sistema_modulo;
      
      console.log('🔍 Módulo actual:', moduloActual);
      console.log('🔍 Módulo preseleccionado:', moduloPreseleccionado);
      
      setOpenAsignacionManager(true);
    });
  };

  const handleCloseAsignacionManager = () => {
    setOpenAsignacionManager(false);
    setCurrentOpcion(null);
  };

  const handleCreateAsignacion = async (data: any) => {
    try {
      const esEdicion = opcionEditando && opcionEditando.idOpcion;
      
      if (esEdicion) {
        // MODO EDICIÓN: Actualizar opción y relación existente
        console.log('🔄 Modo edición - Actualizando opción y relación');
        
        // 1. Actualizar la opción
        const opcionData = {
          nombre: data.nombre,
          descripcion: data.descripcion || "",
          icono: data.icono || "box",
          es_activo: data.es_activo
        };
        
        await updateOpcion(opcionEditando.idOpcion, opcionData);
        console.log('Opción actualizada');
        
        // 2. Buscar y actualizar la relación existente
        const responseRelaciones = await getEmpresaModuloOpciones(1, 1000);
        const relaciones = responseRelaciones.data || [];
        const relacionExistente = relaciones.find((rel: EmpresaModuloOpcion) => 
          rel.idOpcion === opcionEditando.idOpcion
        );
        
        if (relacionExistente) {
          // Actualizar relación existente usando el servicio
          const updateData = {
            id_empresa_sistema_modulo: data.id_empresa_sistema_modulo,
            nombre_alias: data.nombre_alias || data.nombre,
            ruta: data.ruta || ""
          };
          
          console.log('🔄 Actualizando relación con:', updateData);
          await updateEmpresaModuloOpcion(relacionExistente.idEmpresaModuloOpcion, updateData);
          console.log('Relación actualizada');
        }
        
        toast({ 
          title: "Opción y asignación actualizadas correctamente",
          description: "La opción y su asignación han sido actualizadas."
        });
        
      } else {
        // MODO CREACIÓN: Crear nueva opción y relación
        console.log('➕ Modo creación - Creando opción y relación');
        
        // 1. Crear la opción primero
        const opcionData = {
          nombre: data.nombre,
          descripcion: data.descripcion || "",
          icono: data.icono || "box",
          es_activo: data.es_activo
        };
        
        const nuevaOpcion = await createOpcion(opcionData);
        console.log('Opción creada:', nuevaOpcion);
        
        // 2. Crear la relación empresa-módulo-opción usando el servicio
        const relacionData = {
          id_empresa_sistema_modulo: data.id_empresa_sistema_modulo,
          id_opcion: (nuevaOpcion as any)?.data?.id_opcion || (nuevaOpcion as any)?.id_opcion,
          nombre_alias: data.nombre_alias || data.nombre,
          ruta: data.ruta || ""
        };
        
        console.log('➕ Creando relación empresa-módulo-opción con:', relacionData);
        
        const nuevaRelacion = await createEmpresaModuloOpcion(relacionData);
        console.log('Relación creada:', nuevaRelacion);
        
        toast({ 
          title: "Opción y asignación creadas correctamente",
          description: "La opción se ha creado y asignado al módulo correctamente."
        });
      }
      
      // 3. Actualizar estado
      setOpenAsignacionManager(false);
      setCurrentOpcion(null);
      
      const res = await getOpciones(1, 1000);
      const opcionesMapeadas = (res.data || []).map((op: any) =>({
        idOpcion: op.id_opcion,
        nombre: op.nombre,
        descripcion: op.descripcion,
        icono: op.icono,
        esActivo: op.es_activo,
        createdAt: op.created_at,
        updatedAt: op.updated_at
      }));
      setTodasLasOpciones(opcionesMapeadas);
      
    } catch (error) {
      console.error('Error detallado:', {
        error,
        message: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : undefined
      });
      
      toast({ 
        title: "Error al guardar opción y asignación",
        description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (opcion: Opcion) => {
    setOpcionToDelete(opcion);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!opcionToDelete) return;

    try {
      // 1️⃣ Eliminar relaciones primero
      if (empresa && sistema && modulo) {
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        const relacionModulo = relacionesModulos.data.find(
          (rel) =>
            rel.idEmpresa === Number(empresa) &&
            rel.idSistema === Number(sistema) &&
            rel.idModulo === Number(modulo) &&
            rel.estado === "ACTIVO"
        );

        if (relacionModulo) {
          const relaciones = await getEmpresaModuloOpciones(
            1,
            1000,
            relacionModulo.idEmpresaSistemaModulo
          );

          const relacionesDeEstaOpcion = relaciones.data.filter(
            (r: any) => r.idOpcion === opcionToDelete.idOpcion
          );

          for (const rel of relacionesDeEstaOpcion) {
            await deleteEmpresaModuloOpcion(rel.idEmpresaModuloOpcion);
          }
        }
      }

      // 2️⃣ Eliminar la opción
      await deleteOpcion(opcionToDelete.idOpcion);

      toast({ 
        title: "Opción eliminada correctamente",
        description: `La opción "${opcionToDelete.nombre}" ha sido eliminada.`
      });

      // 3️⃣ Actualizar estado local
      setTodasLasOpciones((prev) => prev.filter((o) => o.idOpcion !== opcionToDelete.idOpcion));
      setOpciones((prev) => prev.filter((o) => o.idOpcion !== opcionToDelete.idOpcion));
      
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Ocurrió un error inesperado";
      
      toast({ 
        title: "Error al eliminar opción",
        description: errorMsg,
        variant: "destructive"
      });
    } finally {
      setDeleteDialogOpen(false);
      setOpcionToDelete(null);
    }
  };

  // Procesamiento de las opciones
  const opcionesProcesadas = (() => {
    let data = [...opciones];

    if (search) {
      data = data.filter(
        (m) =>
          m.nombre.toLowerCase().includes(search.toLowerCase()) ||
          m.descripcion?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (tab === "recientes") {
      data.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    }

    return data;
  })();

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-black">Gestión de Opciones</h2>
        <div className="flex items-center gap-4">
          <div className="relative w-[300px]">
            <Input
              placeholder={!modulo ? "Selecciona un módulo para buscar" : "Buscar opciones..."}
              className={`pl-10 border rounded-md text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-black transition-all duration-200 hover:border-orange-400 ${!modulo ? 'border-gray-300 bg-gray-50' : 'border-gray-400 hover:shadow-sm'}`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={!modulo}
            />
          </div>
          <Button 
            onClick={handleOpenAsignacionManager} 
            className="bg-[#424d92] hover:bg-[#313A71] text-white cursor-pointer"
            disabled={!empresa || !sistema}
          >
            <Plus className="mr-2 h-4 w-4" /> Crear y Asignar
          </Button>
        </div>
      </div>

      {/* CONTENEDOR */}
      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-black">Lista de opciones disponibles</h3>
          <OpcionFilters
            empresas={empresas}
            sistemas={sistemas}
            modulos={modulos}
            selectedEmpresa={empresa}
            selectedSistema={sistema}
            selectedModulo={modulo}
            searchTerm={search}           
            onEmpresaChange={handleEmpresaChange}
            onSistemaChange={handleSistemaChange}
            onModuloChange={setModulo}
            onSearchChange={setSearch}
          />
        </div>
        {/* TABS */}
        <div className="flex gap-2 border-b pb-2">
          {["recientes", "todos"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as any)}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                tab === t
                  ? "bg-[#10174B] text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        {/* CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {opcionesProcesadas.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              No hay opciones disponibles para este módulo
            </div>
          ) : (
            opcionesProcesadas
              .filter(op => op && op.idOpcion)
              // Eliminar duplicados por idOpcion antes de renderizar
              .filter((op, index, self) => 
                self.findIndex(o => o.idOpcion === op.idOpcion) === index
              )
              .map((op) => (
              <OpcionCard
                key={op.idOpcion}
                opcion={op}
                onEdit={() => handleEdit(op)}
                onDelete={() => handleDelete(op)}
              />
            ))
          )}
        </div>
      </div>
      {/* MODAL ASIGNACIÓN */}
      <OpcionAsignacionManager
        open={openAsignacionManager}
        onClose={handleCloseAsignacionManager}
        onSubmit={handleCreateAsignacion}
        modulosDisponibles={modulosParaAsignacion}
        opcionEditando={opcionEditando}
        moduloPreseleccionado={(opcionEditando as any)?.id_empresa_sistema_modulo || modulos.find(m => String(m.modulos_id) === modulo)?.id_empresa_sistema_modulo}
      />
      
      {/* Diálogo de Confirmación de Eliminación */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="max-w-lg shadow-xl border-0 rounded-2xl bg-white" aria-describedby="dialog-description">
          <AlertDialogHeader className="pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-linear-to-br from-red-50 to-red-100 rounded-xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-gray-900 m-0">
                  Confirmar Eliminación
                </AlertDialogTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Esta acción es permanente
                </p>
              </div>
            </div>
          </AlertDialogHeader>
          <div id="dialog-description" className="text-gray-700 py-4 px-6">
            <div className="space-y-3">
              <div className="text-sm leading-relaxed">
                Estás a punto de eliminar la siguiente opción. Esta acción no se puede deshacer.
              </div>
              {opcionToDelete && (
                <div className="bg-linear-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Opción</div>
                      <div className="font-semibold text-gray-900">{opcionToDelete.nombre}</div>
                      {opcionToDelete.descripcion && (
                        <div className="text-sm text-gray-600 mt-1">{opcionToDelete.descripcion}</div>
                      )}
                    </div>
                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <AlertDialogFooter className="pt-4 border-t border-gray-100 gap-3">
            <AlertDialogCancel className="flex-1 px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl border-0 font-medium transition-all duration-200 cursor-pointer">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction 
              className="flex-1 px-6 py-2.5 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl border-0 font-medium transition-all duration-200 shadow-lg cursor-pointer"
              onClick={handleConfirmDelete}
            >
              Eliminar Opción
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
