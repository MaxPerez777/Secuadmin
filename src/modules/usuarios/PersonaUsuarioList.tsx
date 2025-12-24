"use client"

import { useEffect, useState, useCallback, useRef } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

import { AdminCardLayout } from "@/layouts/AdminCardLayout";

import { useModalContainer } from "@/components/modal/ModalContainer";
import ModalContainerComponent from "@/components/modal/ModalContainer";
import PersonasForm from "./components/PersonasForm";
import UsuariosForm from "./components/UsuariosForm";
import DetallesUsuario from "./components/DetallesUsuario";
import AccesosSistemas from "./components/AccesosSistemas";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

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

import { Persona } from "@/types/persona";
import { getPersonas, deletePersona } from "@/services/apiPersona";
import { getUsuariosSistemaByPersonaId } from "@/services/apiUsuarios";
import { useAlert } from "@/contexts/AlertContext";

import MuiPagination from "@/components/ui/pagination";

export default function PersonaUsuarioList() {
    const { showAlert } = useAlert();

    // MODAL
    const {
        setShowModalContainer,
        ModalContainer: ModalContainerComponent
    } = useModalContainer();

    // Estado para controlar el formulario persistente
    const [modalType, setModalType] = useState<"register" | "edit" | "asignar-usuario" | null>(null);
    const [personaEdit, setPersonaEdit] = useState<Persona | undefined>(undefined);

    // Estado para personas con usuarios
    const [personasConUsuario, setPersonasConUsuario] = useState<Set<number>>(new Set());
    
    // Estado para el usuario seleccionado
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<any>(null);

    // DATATABLE
    //data
    const [personas, setPersonas] = useState<Persona[]>([]);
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
    const [personaToDelete, setPersonaToDelete] = useState<Persona | null>(null)

    // Función para obtener el usuario de una persona
    const obtenerUsuarioDePersona = useCallback(async (personaId: number) => {
        try {
            const usuarios = await getUsuariosSistemaByPersonaId(personaId);
            if (usuarios.length > 0) {
                setUsuarioSeleccionado(usuarios[0]);
                console.log('Usuario encontrado:', usuarios[0]);
            } else {
                setUsuarioSeleccionado(null);
                console.log('No se encontró usuario para la persona:', personaId);
            }
        } catch (error) {
            console.error('Error al obtener usuario de persona:', error);
            setUsuarioSeleccionado(null);
        }
    }, []);

    // Función para verificar si una persona tiene usuario
    const checkPersonaUsuario = useCallback(async (personaId: number) => {
        try {
            const usuarios = await getUsuariosSistemaByPersonaId(personaId);
            return usuarios.length > 0;
        } catch (error) {
            console.error('Error al verificar usuario de persona:', error);
            return false;
        }
    }, []);

    // Función para verificar todas las personas
    const checkAllPersonasUsuarios = useCallback(async () => {
        const personasConUsuarioSet = new Set<number>();

        for (const persona of personas) {
            if (persona.idPersona) {
                const tieneUsuario = await checkPersonaUsuario(persona.idPersona);
                if (tieneUsuario) {
                    personasConUsuarioSet.add(persona.idPersona);
                }
            }
        }

        setPersonasConUsuario(personasConUsuarioSet);
    }, [personas, checkPersonaUsuario]);

    // Función para manejar asignación de usuario
    const handleAsignarUsuario = useCallback((persona: Persona) => {
        setPersonaEdit(persona);
        setModalType("asignar-usuario");
        setShowModalContainer(true);
    }, [setShowModalContainer]);

    //data
    const fetchPersonas = useCallback(async (page: number = 1, search?: string) => {
        if (isLoading) return;

        setIsLoading(true);
        try {
            const response = await getPersonas(page, itemsPerPage, search)

            setPersonas(response.data)

            const lastPage = Math.max(1, response.meta.totalPages || 1);
            setTotalPages(lastPage);

            setTotalItems(response.meta.total);
            setCurrentPage(response.meta.currentPage || currentPage);
        } catch (error) {
            console.error('Error al cargar personas:', error);
            showAlert('error', 'Error', 'Error al cargar la lista de personas');
            setPersonas([]);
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
            fetchPersonas(currentPage, searchTerm);
            return;
        }

        const refreshChanged = previousRefreshTrigger.current !== refreshTrigger;
        const searchChanged = previousSearchTerm.current !== searchTerm;
        const pageChanged = previousCurrentPage.current !== currentPage;

        previousRefreshTrigger.current = refreshTrigger;
        previousSearchTerm.current = searchTerm;
        previousCurrentPage.current = currentPage;

        if (refreshChanged || searchChanged || pageChanged) {
            fetchPersonas(currentPage, searchTerm);
        }
    }, [fetchPersonas, refreshTrigger, searchTerm, currentPage]);

    // Verificar usuarios después de cargar personas
    useEffect(() => {
        if (personas.length > 0 && !isLoading) {
            checkAllPersonasUsuarios();
        }
    }, [personas, isLoading, checkAllPersonasUsuarios]);

    const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const handleCloseModal = useCallback(() => {
        setShowModalContainer(false);
        setModalType(null);
        setPersonaEdit(undefined);
    }, [setShowModalContainer]);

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
        setPersonaEdit(undefined);
        setModalType("register");
        setShowModalContainer(true);
    }, [setShowModalContainer]);

    const handleEditPersona = useCallback((persona: Persona) => {
        setPersonaEdit(persona);
        setModalType("edit");
        setShowModalContainer(true);
    }, [setShowModalContainer]);

    const handleSelectPersona = useCallback(async (persona: Persona) => {
        // Solo permitir seleccionar si tiene usuario asignado
        if (!personasConUsuario.has(persona.idPersona)) {
            return;
        }
        
        // Si ya está seleccionada, la deselecciona
        if (personaEdit?.idPersona === persona.idPersona) {
            setPersonaEdit(undefined);
            setUsuarioSeleccionado(null);
        } else {
            setPersonaEdit(persona);
            // Obtener el usuario asociado a la persona
            await obtenerUsuarioDePersona(persona.idPersona);
        }
    }, [personaEdit, personasConUsuario, obtenerUsuarioDePersona]);

    const handleDeletePersona = useCallback((persona: Persona) => {
        setPersonaToDelete(persona);
        setDeleteDialogOpen(true);
    }, []);

    const handleConfirmDelete = async () => {
        if (personaToDelete) {
            try {
                if (personaToDelete.idPersona) {
                    await deletePersona(personaToDelete.idPersona);
                }
                showAlert('success', 'Éxito', 'Persona eliminada exitosamente');
                refreshList();
            } catch (error) {
                console.error('Error al eliminar persona:', error);
                showAlert('error', 'Error', `Error al eliminar persona: ${error instanceof Error ? error.message : 'Error desconocido'}`);
            } finally {
                setDeleteDialogOpen(false);
                setPersonaToDelete(null);
            }
        }
    };

    const filteredPersonas = personas.filter(persona => {
        const searchLower = searchTerm.toLowerCase();
        return (
            persona.numeroDocumento.toLowerCase().includes(searchLower) ||
            `${persona.nombre} ${persona.apellidoPaterno} ${persona.apellidoMaterno || ''}`.toLowerCase().includes(searchLower)
        );
    });

    return (
        <AdminCardLayout>
            <AdminCardLayout.Header>
                <div className="m-4">
                    <h1 className="text-[#10174B] text-2xl font-bold">Gestión de Personas y Usuarios</h1>
                    <p className="text-orange-500 text-muted-foreground text-center">Administre personas y sus usuarios asociados</p>
                </div>
            </AdminCardLayout.Header>
            <AdminCardLayout.Content>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-max pb-8">
                    {/* PARTE 1: Tabla de Personas */}
                    <div className="lg:col-span-4 bg-white rounded-lg border border-gray-200 overflow-hidden">
                        {/* Header con búsqueda y botón */}
                        <div className="p-4 border-b border-gray-200 bg-gray-50">
                            <div className="flex flex-col space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-semibold text-[#313A71] mb-4 text-lg">Lista de Personas</h3>
                                    <Button
                                        onClick={handleOpenRegisterModal}
                                        className="bg-[#313A71] hover:bg-[#10174B] text-white cursor-pointer"
                                        size="sm"
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Nueva Persona
                                    </Button>
                                </div>
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                                    <Input
                                        type="search"
                                        placeholder="Buscar por DNI o nombre..."
                                        value={inputValue}
                                        onChange={handleSearchChange}
                                        className="pl-8 text-gray-600"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tabla de personas */}
                        <div className="overflow-y-auto " style={{ height: 'calc(100vh - 0px)' }}>
                            {isLoading ? (
                                <div className="flex items-center justify-center h-32">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                </div>
                            ) : filteredPersonas.length === 0 ? (
                                <div className="flex items-center justify-center h-32 text-gray-500">
                                    <p className="text-center">
                                        {searchTerm ? 'No se encontraron personas' : 'No hay personas registradas'}
                                    </p>
                                </div>
                            ) : (
                                <table className="w-full">
                                    <thead className="bg-gray-50 sticky top-0">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DNI</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Apellidos Y Nombres</th>
                                            <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                            <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredPersonas.map((persona) => (
                                            <tr 
                                                key={persona.idPersona} 
                                                className={`${
                                                    personasConUsuario.has(persona.idPersona) 
                                                        ? `hover:bg-gray-50 cursor-pointer ${
                                                            personaEdit?.idPersona === persona.idPersona ? 'bg-orange-50 border-l-4 border-orange-500' : ''
                                                        }`
                                                        : ''
                                                }`}
                                                onClick={() => handleSelectPersona(persona)}
                                            >
                                                <td className={`px-3 py-2 text-sm ${
                                                    personasConUsuario.has(persona.idPersona) 
                                                        ? 'text-gray-900' 
                                                        : 'text-gray-500 opacity-60'
                                                }`}>{persona.numeroDocumento}</td>
                                                <td className={`px-3 py-2 text-sm ${
                                                    personasConUsuario.has(persona.idPersona) 
                                                        ? 'text-gray-900' 
                                                        : 'text-gray-500 opacity-60'
                                                }`}>
                                                    <div className="font-medium">
                                                        {persona.nombre} {persona.apellidoPaterno}
                                                    </div>
                                                    {persona.apellidoMaterno && (
                                                        <div className="text-xs text-gray-500">{persona.apellidoMaterno}</div>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2 text-center">
                                                    {personasConUsuario.has(persona.idPersona) ? (
                                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                                            Asignado
                                                        </span>
                                                    ) : (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleAsignarUsuario(persona);
                                                            }}
                                                            className="h-7 px-2 text-xs bg-[#5561ad] text-white hover:bg-[#313A71] cursor-pointer"
                                                        >
                                                            Asignar Usuario
                                                        </Button>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2 text-center">
                                                    <div className="flex justify-center space-x-1">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditPersona(persona);
                                                            }}
                                                            className="h-7 w-7 p-0 text-orange-600 hover:text-orange-700 hover:border-orange-300 cursor-pointer"
                                                        >
                                                            <Pencil className="w-3 h-3" />
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeletePersona(persona);
                                                            }}
                                                            className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:border-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                            )}
                            <MuiPagination
                                count={totalPages}
                                page={currentPage}
                                onChange={handlePageChange}
                                className="mt-4 items-center mb-3"
                            />
                        </div>
                    </div>

                    {/* PARTE 2 y 3 en fila horizontal */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* PARTE 2: Detalles de Usuario */}
                        <DetallesUsuario 
                            persona={personaEdit}
                            usuario={usuarioSeleccionado}
                        />

                        {/* PARTE 3: Accesos a Sistemas */}
                        <AccesosSistemas 
                            persona={personaEdit}
                            usuario={usuarioSeleccionado}
                        />
                    </div>
                </div>
            </AdminCardLayout.Content>

            <ModalContainerComponent onClose={handleCloseModal}>
                {(modalType === "register" || modalType === "edit") ? (
                    <PersonasForm
                        persona={modalType === "edit" ? personaEdit : undefined}
                        onSuccess={() => {
                            handleCloseModal();
                            refreshList();
                        }}
                        closeModal={handleCloseModal}
                    />
                ) : modalType === "asignar-usuario" && personaEdit ? (
                    <UsuariosForm
                        persona={personaEdit}
                        onSuccess={() => {
                            handleCloseModal();
                            refreshList();
                        }}
                        closeModal={handleCloseModal}
                    />
                ) : null}
            </ModalContainerComponent>

            {/* Dialogo de confirmación de eliminación */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Eliminación</AlertDialogTitle>
                        <AlertDialogDescription>
                            ¿Estás seguro de que deseas eliminar a la persona "{personaToDelete?.nombre} {personaToDelete?.apellidoPaterno}"?
                            Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>
                            Cancelar
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmDelete}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            Eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminCardLayout>
    );
}
