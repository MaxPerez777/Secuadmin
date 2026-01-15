"use client"

import { useEffect, useState, useCallback, useRef } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card"
import ModalContainerComponent from "@/components/modal/ModalContainer";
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
import { Input } from '@/components/ui/input';
import { Select } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { NavigationOff } from "lucide-react";

import { Sistema } from "@/types/sistemas";
import { Empresa } from "@/types/empresas";
import { EmpresaSistema } from "@/types/empresaSistema";
import { getEmpresas } from "@/services/apiEmpresa";
import { getSistemas, deleteSistema, searchImage, deleteImage } from "@/services/apiSistema";
import { getEmpresaSistemas, DeleteRelationEmpresaSistema, deleteEmpresaSistema } from "@/services/apiEmpresaSistema";
import { useAlert } from "@/contexts/AlertContext";
import { Actions } from "./components/actions";
import SistemaForm from "./SistemasForm";

export default function SistemaList() {

  const { showAlert } = useAlert()

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresaSistemas, setEmpresaSistemas] = useState<EmpresaSistema[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmpresa, setSelectedEmpresa] = useState<number | null>(null);

  const [refreshTrigger, setRefreshTrigger] = useState<number>(0)
  const [showModalContainer, setShowModalContainer] = useState(false);
  const [modalType, setModalType] = useState<"register" | "edit" | null>(null);
  const [sistemaEdit, setSistemaEdit] = useState<Sistema | undefined>(undefined);
  const [sistemaToDelete, setSistemaToDelete] = useState<Sistema | undefined>(undefined);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sistemasData, empresasData, empresaSistemasData] = await Promise.all([
          getSistemas(),
          getEmpresas(),
          getEmpresaSistemas(),
        ]);
        setSistemas(sistemasData.data || []);
        setEmpresas(empresasData.data || []);
        setEmpresaSistemas(empresaSistemasData.data || []);
      } catch (error) {
        console.error("Error al cargar datos:", error);
      }
    };
    fetchData();
  }, [refreshTrigger]);

  const refreshList = useCallback(() => {
    if (isRefreshing.current) return;

    isRefreshing.current = true;

    setTimeout(() => {
      setRefreshTrigger((prev) => prev + 1);
      isRefreshing.current = false;
    }, 500);
  }, []);

  const isRefreshing = useRef(false);

  const getEmpresaSistema = (idSistema: number): string => {
    
    if (!empresaSistemas?.length) return 'Cargando...';
    if (!empresas?.length) return 'Cargando...';
    if (!sistemas.some(s => s.idSistema === idSistema)) return 'Sistema no encontrado';

    const relacion = empresaSistemas.find(rel => {
      const esActivo = rel.esActivo !== false;
      // Eliminar validación de fechas para mostrar todas las relaciones activas
      return rel.idSistema === idSistema && esActivo;
    });

    if (!relacion) return 'Sin empresa asignada';

    const empresa = empresas.find(e => e.idEmpresa === relacion.idEmpresa);
    return empresa?.razonSocial || 'Empresa no encontrada';
  };

  const filteredSistemas = sistemas.filter(sistema => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      sistema.nombre.toLowerCase().includes(searchLower) ||
      sistema.descripcion.toLowerCase().includes(searchLower);

    if (!selectedEmpresa) {
      return matchesSearch;
    }

    const empresaSistema = empresaSistemas.find(r => r.idSistema === sistema.idSistema);
    const matchesEmpresa = empresaSistema && empresaSistema.idEmpresa === selectedEmpresa;

    return matchesSearch && matchesEmpresa;
  });

  const handleOpenRegisterModal = useCallback(() => {
    setModalType("register");
    setShowModalContainer(true);
  }, [setShowModalContainer]);

  const handleConfirmDelete = async () => {
    if (!sistemaToDelete) return;

    try {
      console.log('iniciando eliminacion del sistema:', sistemaToDelete.idSistema);
      // 1. Verificar si el sistema tiene relaciones con empresas
      const relaciones = await getEmpresaSistemas(1, 1000);
      const relacionesSistema = relaciones.data?.filter(
        rel => rel.idSistema === sistemaToDelete.idSistema
      ) || [];

      console.log('relaciones encontradas:', relacionesSistema);
      if (relacionesSistema.length > 0) {
        try {
          for (const rel of relacionesSistema) {
            try {
              const existeRelacion = await verificarRelacionExistente(rel.idEmpresa, sistemaToDelete.idSistema);
              console.log('Existe relacion:', existeRelacion);
              if (existeRelacion) {
                await deleteEmpresaSistema(rel.idEmpresa, sistemaToDelete.idSistema);
                console.log('Relacion eliminada:', rel.idEmpresa, sistemaToDelete.idSistema);
              }
            } catch (error) {
              console.error(`Error al procesar relación con empresa ${rel.idEmpresa}:`, error);
              // Continuar con las demás relaciones
            }
          }
        } catch (error) {
          // Si el usuario cancela
          setDeleteDialogOpen(false);
          setSistemaToDelete(undefined);
          return;
        }
      }

      // 4. Si el sistema tiene imagen, intentar eliminarla primero
      if (sistemaToDelete.imgSistema) {
        try {
          const imagenData = await searchImage(sistemaToDelete.imgSistema);
          if (typeof imagenData.idImagen === "number") {
            try {
              await deleteImage(imagenData.idImagen);
            } catch (imageError) {
              if (!(imageError instanceof Error) || !imageError.message.includes('no encontrada')) {
                console.error('Error al eliminar la imagen:', imageError);
              }
            }
          }
        } catch (searchError) {
          if (!(searchError instanceof Error) || !searchError.message.includes('no encontrada')) {
            console.error('Error al buscar la imagen:', searchError);
          }
        }
      }

      // 5. Eliminar el sistema
      console.log('Eliminando sistema:', sistemaToDelete.idSistema);
      await deleteSistema(sistemaToDelete.idSistema);

      // 6. Mostrar mensaje de éxito
      showAlert(
        "success",
        "Sistema eliminado",
        relacionesSistema.length > 0
          ? "Se eliminaron las asignaciones y el sistema correctamente"
          : "El sistema se ha eliminado correctamente"
      );

      refreshList();

    } catch (error) {
      console.error('Error al eliminar el sistema:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

      if (errorMessage.includes('no encontrado') || errorMessage.includes('404')) {
        showAlert("warning", "No encontrado", "El recurso solicitado ya no existe");
        refreshList();
      } else {
        showAlert(
          "error",
          "Error al eliminar",
          "Ocurrió un error al intentar eliminar el sistema. Por favor, inténtelo de nuevo."
        );
      }
    } finally {
      setDeleteDialogOpen(false);
      setSistemaToDelete(undefined);
    }
  };

  // Función auxiliar para verificar si una relación existe
  const verificarRelacionExistente = async (idEmpresa: number, idSistema: number): Promise<boolean> => {
    try {
      const response = await getEmpresaSistemas(1, 1000);
      return response.data?.some(rel =>
        rel.idEmpresa === idEmpresa && rel.idSistema === idSistema
      ) || false;
    } catch (error) {
      console.error('Error al verificar relación:', error);
      return false;
    }
  };

  const handleOpenEditModal = useCallback((sistema: Sistema) => {
    setSistemaEdit(sistema);
    setModalType("edit");
    setShowModalContainer(true);
  }, [setShowModalContainer]);

  const onDelete = useCallback((sistema: Sistema) => {
    setSistemaToDelete(sistema);
    setDeleteDialogOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalType(null);
    setSistemaEdit(undefined);
    setShowModalContainer(false);
    setDeleteDialogOpen(false);
  }, [])

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Gestión de Sistemas</h1>
          <p className="text-sm text-gray-600">Administración de sistemas de la plataforma</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="p-1">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          {/* Selector de Empresa */}
          <div className="w-full md:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Empresa
            </label>
            <Select
              className="w-full cursor-pointer"
              options={empresas.map(e => ({
                value: e.idEmpresa.toString(),
                label: e.razonSocial
              }))}
              value={selectedEmpresa?.toString() || ""}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setSelectedEmpresa(e.target.value ? parseInt(e.target.value) : null)
              }
            />
          </div>
          {/* Buscador */}
          <div className="w-full md:auto flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <div className="relative" style={{ minWidth: '200px', maxWidth: '500px' }}>
              <Input
                type="text"
                placeholder="Buscar por nombre o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 text-gray-600"
              />
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
          <div className="w-full md:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-6">

            </label>
            <Button
              className="bg-blue-dark hover:bg-navy w-full cursor-pointer "
              onClick={handleOpenRegisterModal}
            >
              <Plus className="h-4 w-4" />
              Registrar Nuevo Sistema
            </Button>
          </div>
        </div>
      </div>
      {/* Lista de Sistemas */}
      {filteredSistemas.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSistemas.map((sistema) => (
            <Card key={sistema.idSistema} className="overflow-hidden hover:shadow-lg transition">
              <div className="relative h-48 bg-gray-100">
                <Actions
                  sistema={sistema}
                  onEdit={() => handleOpenEditModal(sistema)}
                  onDelete={() => onDelete(sistema)}
                />
                <img
                  src={sistema.imgSistema}
                  alt={sistema.nombre}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-4 space-y-3">
                <h3 className="text-lg font-semibold text-navy text-center">
                  {sistema.nombre}
                </h3>
                <div className="flex items-center text-sm text-orange">
                  <svg
                    className="h-4 w-4 mr-2 text-orange-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  {getEmpresaSistema(sistema.idSistema) || 'Sin empresa asignada'}
                </div>
                <p className="text-sm text-gray-600 line-clamp-2 text-left">
                  {sistema.descripcion || 'Sin descripción'}
                </p>
                <div className="flex justify-between items-center pt-2 border-t text-xs">
                  <span className="text-gray-500">v{sistema.version || '1.0.0'}</span>
                  <span className={`px-2 py-1 rounded-full ${sistema.esActivo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {sistema.esActivo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 flex flex-col items-center space-y-3 bg-white rounded-lg p-8">
          <NavigationOff className="w-24 h-24 text-gray-400" />
          <p className="text-gray-500">No se encontraron sistemas que coincidan con la búsqueda.</p>
        </div>
      )}
      {/* Diálogo de Confirmación de Eliminación */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="max-w-lg shadow-xl border-0 rounded-2xl bg-white">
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
          <AlertDialogDescription className="text-gray-700 py-4">
            <div className="space-y-3">
              <p className="text-sm leading-relaxed">
                Estás a punto de eliminar el siguiente sistema. Esta acción no se puede deshacer.
              </p>
              {sistemaToDelete && (
                <div className="bg-linear-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Sistema</p>
                      <p className="font-semibold text-gray-900">{sistemaToDelete.nombre}</p>
                      {sistemaToDelete.version && (
                        <p className="text-sm text-gray-600 mt-1">Versión: {sistemaToDelete.version}</p>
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
          </AlertDialogDescription>
          <AlertDialogFooter className="pt-4 border-t border-gray-100 gap-3">
            <AlertDialogCancel className="flex-1 px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl border-0 font-medium transition-all duration-200 cursor-pointer">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction className="flex-1 px-6 py-2.5 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl border-0 font-medium transition-all duration-200 shadow-lg">
              <Button 
                variant="destructive" 
                onClick={handleConfirmDelete}
                className="w-full bg-transparent hover:bg-transparent text-white border-0 p-0 font-medium cursor-pointer"
              >
                Eliminar Sistema
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Modal de Formulario */}
      <ModalContainerComponent onClose={handleCloseModal}>
        {(modalType === "register" || modalType === "edit") && (
          <SistemaForm
            sistema={modalType === "edit" ? sistemaEdit : undefined}
            onSuccess={() => {
              handleCloseModal();
              refreshList();
            }}
            closeModal={handleCloseModal}
          />
        )}
      </ModalContainerComponent>
    </div>
  );
}