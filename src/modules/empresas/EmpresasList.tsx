"use  client"

import { useEffect, useState, useContext, useMemo, useCallback, useRef } from "react";
import { Plus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card"

import { useModalContainer } from "@/components/modal/ModalContainer";
import ModalContainerComponent from "@/components/modal/ModalContainer";
import EmpresasForm from "./EmpresasForm"

import Datatable from "@/components/table/datatable";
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

import { Empresa } from "@/types/empresas";
import { getEmpresas, deleteEmpresa, searchImage, deleteImage } from "@/services/apiEmpresa";
import { getEmpresasColumns } from "./columns";
import { useAlert } from "@/contexts/AlertContext";

import MuiPagination from "@/components/ui/pagination";
import { EmpresaDetailsModal } from "./components/EmpresaDetailsModal";

export default function EmpresasList() {
    // Detalles Modal State
    const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const handleViewEmpresa = (empresa: Empresa) => {
        setSelectedEmpresa(empresa);
        setIsDetailsOpen(true);
    };

    const handleCloseDetails = () => {
        setIsDetailsOpen(false);
        setSelectedEmpresa(null);
    };

    //MODAL
    const {
        setShowModalContainer,
        // closeModal: closeModalFromHook,
        // ModalContainer
        ModalContainer: ModalContainerComponent
    } = useModalContainer()
    // const [showModalContainer, setShowModalContainerLocal] = useState(false);

    // Estado para controlar el formulario persistente
    const [modalType, setModalType] = useState<"register" | "edit" | null>(null);
    const [empresaEdit, setEmpresaEdit] = useState<Empresa | undefined>(undefined);
    // ...detalle

    const { showAlert } = useAlert()
    //DATATABLE
    //data
    const [empresas, setEmpresa] = useState<Empresa[]>([]);
    //busqueda
    const [refreshTrigger, setRefreshTrigger] = useState<number>(0)
    const [searchTerm, setSearchTerm] = useState<string>("")
    const [inputValue, setInputValue] = useState<string>("")
    //paginacion
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)
    const [totalItems, setTotalItems] = useState<number>(0)
    const [itemsPerPage] = useState<number>(10)
    //loader
    const [isLoading, setIsLoading] = useState<boolean>(false)
    //delete
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [empresaToDelete, setEmpresaToDelete] = useState<Empresa | null>(null)
    //data
    const fetchEmpresas = useCallback(async (page: number = 1, search?: string) => {
        if (isLoading) return;

        setIsLoading(true);
        try {
            const response = await getEmpresas(page, itemsPerPage, search)

            setEmpresa(response.data)

            const lastPage = Math.max(1, response.meta.lastPage);
            setTotalPages(lastPage);

            setTotalItems(response.meta.total);
            setCurrentPage(response.meta.currentPage);
        } catch (error) {
            console.error('Error al cargar proyectos:', error);
            showAlert('error', 'Error', 'Error al cargar la lista de empresas');
            setEmpresa([]);
            setTotalPages(1);
            setTotalItems(0);
        } finally {
            setIsLoading(false)
        }
    }, [showAlert, itemsPerPage, isLoading])

    const isInitialMount = useRef(true)
    const previousRefreshTrigger = useRef(refreshTrigger)
    const previousSearchTerm = useRef(searchTerm)
    const previousCurrentPage = useRef(currentPage)

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            fetchEmpresas(currentPage, searchTerm);
            return;
        }

        const refreshChanged = previousRefreshTrigger.current !== refreshTrigger;
        const searchChanged = previousSearchTerm.current !== searchTerm;
        const pageChanged = previousCurrentPage.current !== currentPage;

        previousRefreshTrigger.current = refreshTrigger;
        previousSearchTerm.current = searchTerm;
        previousCurrentPage.current = currentPage;

        if (refreshChanged || searchChanged || pageChanged) {
            fetchEmpresas(currentPage, searchTerm);
        }
    }, [fetchEmpresas, refreshTrigger, searchTerm, currentPage]);

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);
    }, []);

    useEffect(() => {
        const handler = setTimeout(() => {
            setSearchTerm(inputValue);
            if (inputValue !== searchTerm) {
                setCurrentPage(1);
            }
        }, 500);

        return () => clearTimeout(handler);
    }, [inputValue, searchTerm]);

    const isRefreshing = useRef(false);

    const refreshList = useCallback(() => {
        if (isRefreshing.current) return;

        isRefreshing.current = true;

        setTimeout(() => {
            setRefreshTrigger((prev) => prev + 1);
            setCurrentPage(1);
            setTimeout(() => {
                isRefreshing.current = false;
            }, 500);
        }, 500);
    }, []);

    const handleOpenRegisterModal = useCallback(() => {
        setEmpresaEdit(undefined);

    }, [setShowModalContainer]);

    const handleConfirmDelete = async () => {
        if (empresaToDelete) {
            try {
                // 1. Primero intentar eliminar la imagen (si existe)
                if (empresaToDelete.logoUrl) {
                    try {
                        const imagenData = await searchImage(empresaToDelete.logoUrl);
                        console.log('imagenData: ', imagenData.idImagen);

                        if (typeof imagenData.idImagen === 'number') {
                            console.log('Eliminando imagen primero...');
                            await deleteImage(imagenData.idImagen);
                            console.log('Imagen eliminada correctamente');
                        }
                    } catch (imageError) {
                        console.warn('No se pudo eliminar la imagen (puede que ya no exista):', imageError);
                        // Continuar con la eliminación de la empresa aunque falle la imagen
                    }
                }

                // 2. Luego eliminar la empresa (esto es crítico)
                console.log('Eliminando empresa:', empresaToDelete.idEmpresa);
                await deleteEmpresa(empresaToDelete.idEmpresa);
                showAlert('success', 'Éxito', 'Empresa eliminada exitosamente');

                refreshList();
            } catch (error) {
                console.error('Error al eliminar empresa:', error);
                showAlert('error', 'Error', `Error al eliminar empresa: ${error instanceof Error ? error.message : 'Error desconocido'}`);
            } finally {
                setDeleteDialogOpen(false);
                setEmpresaToDelete(null);
            }
        }
    }

    const handleOpenEditModal = useCallback((empresa: Empresa) => {
        setEmpresaEdit(empresa);
        // setProyectoDetalle(undefined);
        setModalType("edit");
        setShowModalContainer(true);

    }, [setShowModalContainer]);

    const onEdit = handleOpenEditModal;

    const onDelete = useCallback(
        (empresa: Empresa) => {
            setEmpresaToDelete(empresa);
            setDeleteDialogOpen(true);
        },
        []
    )

    //columns
    const columns = useMemo(() => getEmpresasColumns({
        onEdit,
        onDelete,
        onView: handleViewEmpresa
    }), [handleOpenEditModal, handleViewEmpresa])

    const handleCloseModal = useCallback(() => {
        setModalType(null);
        setEmpresaEdit(undefined);
        setShowModalContainer(false);
    }, [setShowModalContainer]);

    return (
        <>
            <main className="flex flex-1 flex-col p-2 md:p-6 bg-white">
                <Card>
                    <CardContent className="p-2">
                        {/* Header - alineado a la derecha */}
                        <div className="flex flex-col gap-2 mb-2">
                            <div className="w-full">
                                <h2 className="text-2xl font-bold text-navy mb-2">Listado de Empresas</h2>
                                <p className="text-sm text-gray-600 mb-4">Administración de empresas de la plataforma</p>
                                
                                {/* Barra de búsqueda y Botón - alineados a la derecha */}
                                <div className="flex flex-col md:flex-row items-center gap-4 justify-end">
                                    {/* Barra de búsqueda - más ancha */}
                                    <div className="w-full md:w-96">
                                        <div className="relative w-full">
                                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                </svg>
                                            </div>
                                            <input
                                                type="text"
                                                placeholder="Buscar empresas..."
                                                value={inputValue}
                                                onChange={handleSearchChange}
                                                autoComplete="off"
                                                className="w-full pl-9 pr-4 py-2 text-sm border border-navy-200 focus:border-orange-500 rounded-md focus:outline-none focus:ring-amber-600 text-navy"
                                            />
                                        </div>
                                    </div>
                                    
                                    {/* Botón registrar */}
                                    <div className="w-full md:w-auto">
                                        <Button
                                            onClick={() => {
                                                setEmpresaEdit(undefined);
                                                setModalType("register");
                                                setShowModalContainer(true);
                                            }}
                                            variant="default"
                                            className="bg-[#313A71] hover:bg-[#10174B] text-white whitespace-nowrap cursor-pointer" 
                                        >
                                            <Plus className="h-4 w-4" />
                                            Registrar Empresa
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Contenido */}
                        {isLoading ? (
                            <div className="flex justify-center items-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0C4A6E]"></div>
                            </div>
                        ) : empresas.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                {searchTerm ? 'No se encontraron proyectos que coincidan con tu búsqueda' : 'No hay proyectos disponibles'}
                            </div>
                        ) : (
                            <Datatable data={empresas} columns={columns} />
                        )}
                        {/* Paginacion */}
                        {empresas.length > 0 && !isLoading && (
                            <div className="mt-7 flex justify-end">
                                <MuiPagination
                                    count={totalPages}
                                    page={currentPage}
                                    onChange={(_, value) => handlePageChange(value)}
                                    showFirstButton
                                    showLastButton
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
            <EmpresaDetailsModal 
                empresa={selectedEmpresa}
                isOpen={isDetailsOpen}
                onClose={handleCloseDetails}
            />
            <ModalContainerComponent onClose={handleCloseModal}>
                {(modalType === "register" || modalType === "edit") ? (
                    <EmpresasForm
                        empresa={modalType === "edit" ? empresaEdit : undefined}
                        onSuccess={() => {
                            handleCloseModal();
                            refreshList();
                        }}
                        closeModal={handleCloseModal}
                    />
                ) : null}
            </ModalContainerComponent>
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
                                Estás a punto de eliminar la siguiente empresa. Esta acción no se puede deshacer.
                            </p>
                            {empresaToDelete && (
                                <div className="bg-linear-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Empresa</p>
                                            <p className="font-semibold text-gray-900">{empresaToDelete.razonSocial}</p>
                                            {empresaToDelete.ruc && (
                                                <p className="text-sm text-gray-600 mt-1">RUC: {empresaToDelete.ruc}</p>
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
                                Eliminar Empresa
                            </Button>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
};
