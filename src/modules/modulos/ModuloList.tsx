"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
import {
  getModulos,
  createModulo,
  updateModulo,
  deleteModulo,
} from "@/services/apiModulos";

import { ModuloFilters } from "./components/ModuloFilters";
import { ModuloCard } from "./ModuloCard";
import { ModuloManager } from "./ModuloForm";

import { Modulo } from "@/types/modulos";

export default function ModuloList() {
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [sistemas, setSistemas] = useState<any[]>([]);
  const [relaciones, setRelaciones] = useState<any[]>([]);
  const [modulos, setModulos] = useState<Modulo[]>([]);

  const [empresa, setEmpresa] = useState("");
  const [sistema, setSistema] = useState("");
  const [search, setSearch] = useState("");
  
  // Handle empresa change and reset sistema
  const handleEmpresaChange = (idEmpresa: string) => {
    setEmpresa(idEmpresa);
    setSistema(""); // Reset sistema when empresa changes
  };

  const [tab, setTab] = useState<"todos" | "activos" | "recientes">("todos");
  const [openManager, setOpenManager] = useState(false);
  const [moduloEditando, setModuloEditando] = useState<Modulo | null>(null);
  
  // Estados para el diálogo de eliminación
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [moduloToDelete, setModuloToDelete] = useState<Modulo | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  const [todosLosModulos, setTodosLosModulos] = useState<Modulo[]>([]);

  // Cargar todos los módulos al inicio
  useEffect(() => {
    const cargarTodosLosModulos = async () => {
      const res = await getModulos(1, 1000);
      setTodosLosModulos(res.data || []);
    };
    cargarTodosLosModulos();
  }, []);
  // Filtrar módulos cuando cambia empresa, sistema o se cargan todos los módulos
  useEffect(() => {
    const filtrarModulos = async () => {
      if (!empresa || !sistema) {
        setModulos([]);
        return;
      }
      try {
        // Obtener las relaciones empresa-sistema-módulo
        const relaciones = await getEmpresaSistemaModulos(1, 1000);
      
        // Obtener los datos completos de los módulos filtrados
        const modulosFiltrados = relaciones.data
          .filter(rel => 
            rel.idEmpresa === Number(empresa) && 
            rel.idSistema === Number(sistema) &&
            rel.estado === 'ACTIVO'
          )
          // Obtener los datos completos de los módulos filtrados
          .map(rel => todosLosModulos.find(mod => mod.modulos_id === rel.idModulo))
          .filter((mod): mod is Modulo => mod !== undefined); // Type guard para asegurar que solo hay Modulo

        setModulos(modulosFiltrados);
      } catch (error) {
        console.error('Error al filtrar módulos:', error);
        setModulos([]);
      }
    };
    filtrarModulos();
  }, [empresa, sistema, todosLosModulos]);

const handleCreate = async (data: any, id?: number) => {
  try {
    if (id) {
      // Editar módulo existente
      console.log('Editando módulo con datos:', data);
      await updateModulo(id, data);
      toast({ 
        title: "Módulo actualizado correctamente",
        description: "El módulo se ha actualizado correctamente."
      });
    } else {
      // Crear nuevo módulo
      console.log('Creando módulo con datos:', data);
      const nuevoModulo = await createModulo(data);
      console.log('Módulo creado:', nuevoModulo);
      
      // 2. Luego creamos la relación empresa-sistema-módulo
      if (empresa && sistema) {
        const fechaActual = new Date().toISOString();
        const relacionData = {
          id_empresa: Number(empresa),
          id_sistema: Number(sistema),
          id_modulo: (nuevoModulo as any)?.data?.modulos_id || (nuevoModulo as any)?.modulos_id,
          estado: 'ACTIVO',
          fecha_activacion: fechaActual,
          fecha_expiracion: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 año después
        };
        
        console.log('Creando relación con:', relacionData);
        
        const response = await fetch('/api/proxy?service=config&path=empresa-sistema-modulo', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(relacionData),
          credentials: 'include',
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('Error en la respuesta del servidor:', {
            status: response.status,
            statusText: response.statusText,
            errorData
          });
          throw new Error(errorData.message || 'Error al crear la relación empresa-sistema-módulo');
        }

        const relacionCreada = await response.json();
        console.log('Relación creada:', relacionCreada);
      }
      
      toast({ 
        title: "Módulo creado correctamente",
        description: "El módulo se ha creado y vinculado al sistema correctamente."
      });
    }
    
    setOpenManager(false);
    
    // Recargar los módulos
    const res = await getModulos(1, 1000);
    setTodosLosModulos(res.data || []);
  } catch (error) {
    console.error('Error detallado:', {
      error,
      message: error instanceof Error ? error.message : 'Error desconocido',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    toast({ 
      title: "Error al crear módulo",
      description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
      variant: "destructive"
    });
  }
};

  const handleEdit = (modulo: Modulo) => {
    setModuloEditando(modulo);
    setOpenManager(true);
  };

  const handleCloseManager = () => {
    setOpenManager(false);
    setModuloEditando(null);
  };

  const handleDelete = async (modulo: Modulo) => {
    setModuloToDelete(modulo);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!moduloToDelete) return;
    
    try {
      await deleteModulo(moduloToDelete.modulos_id);
      toast({ 
        title: "Módulo eliminado correctamente",
        description: `El módulo "${moduloToDelete.nombre}" ha sido eliminado.`
      });
      
      // Actualizar la lista de módulos después de eliminar
      const res = await getModulos(1, 1000);
      setTodosLosModulos(res.data || []);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Ocurrió un error inesperado";
      
      // Mostrar el error en un toast para que sea visible en producción
      toast({ 
        title: "Error al eliminar módulo",
        description: errorMsg,
        variant: "destructive"
      });
      
      // Verificar si es el error específico de opciones vinculadas (más flexible)
      const opcionesVinculadasKeywords = [
        "opciones vinculadas",
        "vinculadas",
        "opción",
        "dependencias",
        "relacionado",
        "asociado"
      ];
      
      const tieneOpcionesVinculadas = opcionesVinculadasKeywords.some(keyword => 
        errorMsg.toLowerCase().includes(keyword.toLowerCase())
      );
      
      if (tieneOpcionesVinculadas) {
        setErrorMessage(`No se puede eliminar el módulo "${moduloToDelete?.nombre}" porque tiene opciones vinculadas. Primero debe eliminar las opciones asociadas.`);
        setErrorDialogOpen(true);
      }
    } finally {
      setDeleteDialogOpen(false);
      setModuloToDelete(null);
    }
  };
  //  PROCESAMIENTO (COMO TU CÓDIGO ORIGINAL)
  const modulosProcesados = (() => {
    let data = [...modulos];

    if (search) {
      data = data.filter(
        (m) =>
          m.nombre.toLowerCase().includes(search.toLowerCase()) ||
          m.descripcion?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (tab === "activos") {
      data = data.filter((m) => m.es_activo);
    }

    if (tab === "recientes") {
      data.sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );
    }

    return data;
  })();

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-black">Gestión de Módulos</h2>
        <Button 
          onClick={() => setOpenManager(true)} 
          className="bg-blue-900 hover:bg-blue-700"
          disabled={!sistema}
        >
          <Plus className="mr-2 h-4 w-4" /> Agregar Módulo
        </Button>
      </div>

      {/* CONTENEDOR */}
      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-black">Lista de módulos disponibles</h3>
          <ModuloFilters
            empresas={empresas}
            sistemas={sistemas}
            selectedEmpresa={empresa}
            selectedSistema={sistema}
            searchTerm={search}
            onEmpresaChange={handleEmpresaChange}
            onSistemaChange={setSistema}
            onSearchChange={setSearch}
          />
        </div>

        {/* TABS */}
        <div className="flex gap-2 border-b pb-2">
          {["recientes", "activos", "todos"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as any)}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                tab === t
                  ? "bg-blue-900 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {modulosProcesados.map((m) => (
            <ModuloCard
              key={m.modulos_id}
              modulo={m}
              onEdit={() => handleEdit(m)}
              onDelete={() => handleDelete(m)}
            />
          ))}
        </div>
      </div>

      {/* MODAL */}
      <ModuloManager
        open={openManager}
        onClose={handleCloseManager}
        onSubmit={handleCreate}
        sistemaId={sistema}
        modulo={moduloEditando}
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
                Estás a punto de eliminar el siguiente módulo. Esta acción no se puede deshacer.
              </div>
              {moduloToDelete && (
                <div className="bg-linear-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Módulo</div>
                      <div className="font-semibold text-gray-900">{moduloToDelete.nombre}</div>
                      {moduloToDelete.descripcion && (
                        <div className="text-sm text-gray-600 mt-1">{moduloToDelete.descripcion}</div>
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
              className="flex-1 px-6 py-2.5 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl border-0 font-medium transition-all duration-200 shadow-lg"
              onClick={handleConfirmDelete}
            >
              Eliminar Módulo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Diálogo de Error - Opciones Vinculadas */}
      <AlertDialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
        <AlertDialogContent className="max-w-lg shadow-xl border-0 rounded-2xl bg-white" aria-describedby="error-dialog-description">
          <AlertDialogHeader className="pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-linear-to-br from-amber-50 to-orange-100 rounded-xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-gray-900 m-0">
                  No se puede eliminar el módulo
                </AlertDialogTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Existen dependencias activas
                </p>
              </div>
            </div>
          </AlertDialogHeader>
          <div id="error-dialog-description" className="text-gray-700 py-4 px-6">
            <div className="space-y-3">
              <div className="text-sm leading-relaxed">
                {errorMessage}
              </div>
              <div className="bg-linear-to-r from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-amber-800">Solución recomendada:</div>
                    <div className="text-sm text-amber-700 mt-1">
                      Primero elimine todas las opciones asociadas a este módulo y luego intente eliminar el módulo nuevamente.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <AlertDialogFooter className="pt-4 border-t border-gray-100">
            <AlertDialogAction 
              className="w-full px-6 py-2.5 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl border-0 font-medium transition-all duration-200 shadow-lg"
              onClick={() => setErrorDialogOpen(false)}
            >
              Entendido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
