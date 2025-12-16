"use  client"

import { useEffect, useState, useContext, useMemo, useCallback, useRef } from "react";
import { Plus } from "lucide-react";

import { AdminCardLayout } from "@/layouts/AdminCardLayout";

import { Card, CardAction, CardContent, CardDescription, CardTitle, CardHeader } from "@/components/ui/card"
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { SearchBar } from "@/components/search/SearchBar";
import ModalContainerComponent from "@/components/modal/ModalContainer";
// import EmpresasForm from "./EmpresasForm"

import { Button } from '@/components/ui/button';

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

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Pencil, Trash2, NavigationOff } from "lucide-react";

import { Sistema } from "@/types/sistemas";
import { Empresa } from "@/types/empresas";
import { EmpresaSistema } from "@/types/empresaSistema";
import { getEmpresas } from "@/services/apiEmpresa";
import { getSistemas, deleteSistema, searchImage, deleteImage } from "@/services/apiSistema";
import { getEmpresaSistemas } from "@/services/apiEmpresaSistema";
import { useAlert } from "@/contexts/AlertContext";

import { Actions } from "./components/acctions";

import SistemaForm from "./SistemasForm";

export default function SistemaList() {

  interface SistemaModalProps {
    sistema: {
      nombre: string;
      descripcion: string;
      version: string;
      esActivo: boolean;
      imgSistema: string;
    }
  }

  const { showAlert } = useAlert()

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresaSistemas, setEmpresaSistemas] = useState<EmpresaSistema[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmpresa, setSelectedEmpresa] = useState("");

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
  }, []);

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
    const empresaSistemasData = empresaSistemas.find(r => r.idSistema === idSistema);
    if (!empresaSistemasData) return "sin empresa asignada";

    const empresa = empresas.find(e => e.idEmpresa === empresaSistemasData.idEmpresa);
    return empresa?.razonSocial || "Empresa no encontrada";
  };

  const filteredSistemas = sistemas.filter(sistema => {
    const searchLower = searchTerm.toLowerCase();
    return (
      sistema.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sistema.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleOpenRegisterModal = useCallback(() => {
    setModalType("register");
    setShowModalContainer(true);
  }, [setShowModalContainer]);

  const handleConfirmDelete = async () => {
    if (sistemaToDelete) {
      try {
        await deleteSistema(sistemaToDelete.idSistema);
        showAlert("success", "Sistema eliminado correctamente", "Sistema eliminado correctamente");
        const imagenData = await searchImage(sistemaToDelete.imgSistema);
        if (typeof imagenData.idImagen === "number") {
          await deleteImage(imagenData.idImagen);
        }
        refreshList();
      } catch (error) {
        showAlert("error", "Error al eliminar el sistema", "Error al eliminar el sistema");
      }
    }
  }

  const handleOpenEditModal = useCallback((sistema: Sistema) => {
    setSistemaEdit(sistema);
    setModalType("edit");
    setShowModalContainer(true);
  }, [setShowModalContainer]);

  const onEdit = handleOpenEditModal;

  const onDelete = useCallback(
    (sistema: Sistema) => {
      setSistemaToDelete(sistema);
      setDeleteDialogOpen(true);
    },
    []
  )

  const columns = useMemo(() => Actions({
    onEdit,
    onDelete,
  }), [handleOpenEditModal])

  const handleCloseModal = useCallback(() => {
    setModalType(null);
    setSistemaEdit(undefined);
    setShowModalContainer(false);
  }, [setShowModalContainer]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-3">
      {/* Encabezado y búsqueda */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Lista de Sistemas</h1>
          <p className="text-gray-600">Gestión de sistemas de la plataforma</p>
        </div>

        {/* seleccion de empresas */}
        <div>

        </div>

        {/* Buscador */}
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <Input
            type="text"
            placeholder="Buscar por nombre o descripción..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-sm rounded-md focus:outline-none focus:ring-amber-600 text-navy"

          />
        </div>
        <Button className="bg-blue-dark hover:bg-navy cursor-pointer"
          onClick={handleOpenRegisterModal}

        >
          <Plus className="h-4 w-4" />
          Registrar Sistemas
        </Button>
      </div>

      {/* Lista de sistemas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredSistemas.map((sistema) => (
          <Card key={sistema.idSistema} className="relative overflow-hidden hover:shadow-lg transition-shadow w-full min-w-[370px]">
            {/* Imagen del sistema (placeholder por ahora) */}
            <div className="w-full h-55 bg-gray-100 flex items-center justify-center cursor-pointer">
              <Actions
                onEdit={handleOpenEditModal}
                onDelete={handleConfirmDelete}
              />
              <ModalContainerComponent onClose={handleCloseModal}>
                {(modalType === "register" || modalType === "edit") ? (
                  <SistemaForm
                    sistema={modalType === "edit" ? sistemaEdit : undefined}
                    onSuccess={() => {
                      handleCloseModal();
                      refreshList();
                    }}
                    closeModal={handleCloseModal}
                  />
                ) : null}

              </ModalContainerComponent>
              <img src={sistema.imgSistema}
                alt={sistema.nombre}
                //className="max-w-full max-h-full object-contain"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Contenido de la tarjeta */}
            <CardContent className="p-6">
              <div className="space-y-3">
                {/* Nombre del sistema */}
                <h3 className="text-2xl font-semibold text-navy text-center">
                  {sistema.nombre}
                </h3>

                {/* Empresa asignada */}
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

                {/* Descripción */}
                <p className="text-l text-navy line-clamp-2">
                  {sistema.descripcion || 'Sin descripción disponible'}
                </p>

                {/* Versión y estado */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    v{sistema.version || '1.0.0'}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${sistema.esActivo
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                    }`}>
                    {sistema.esActivo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {filteredSistemas.length === 0 && (
        <div className="text-center py-12 flex flex-col items-center space-y-3">
          <NavigationOff className="w-24 h-24 text-gray-400 align-baseline" />
          <p className="text-gray-500">No se encontraron sistemas que coincidan con la búsqueda.</p>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro de eliminar este sistema?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el sistema:
              {sistemaToDelete && (
                <span className="font-semibold"> {sistemaToDelete.nombre}</span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
            >
              <Button variant="destructive" onClick={handleConfirmDelete}>Eliminar</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>

  );
} 