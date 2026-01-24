'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { ChevronDown, User, UserRoundCog, Settings, LogOut, Menu, X, Package } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from '@/hooks/usePermissions';
import PerfilUsuarioForm from '@/modules/perfilUsuario/perfilUsuarioForm';
import { getSistemas } from '@/services/apiSistema';
import { getModulos } from '@/services/apiModulos';
import { getOpcionesPorSistema } from '@/services/apiOpcionesPorSistema';
import { getEmpresaSistemaModulos } from '@/services/apiEmpresaSistemaModulo';

interface MenuItem {
    name: string;
    href: string;
    module?: string;
    isSystem?: boolean;
    sistemaId?: number;
    submenus?: MenuItem[];
    isModulo?: boolean;
    moduloId?: number;
}

export default function Navbar() {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [menuItems, setMenuItems] = useState<Array<MenuItem | React.ReactNode>>([]);
    const [loading, setLoading] = useState(true);
    const [isPerfilModalOpen, setIsPerfilModalOpen] = useState(false);
    const router = useRouter();
    const { logout, user } = useAuth();
    const { canAccessModule, isSuperAdmin, loading: permissionsLoading } = usePermissions();
    const pathname = usePathname();

    // Menú base siempre visible (sin Home, se carga dinámicamente)
    const baseMenuItems: MenuItem[] = [];

    // Estado para sistemas cargados dinámicamente
    const [sistemas, setSistemas] = useState<MenuItem[]>([]);

    // useEffect principal para manejar toda la lógica de carga de sistemas y módulos
    useEffect(() => {
        const loadSistemasYModulos = async () => {
            try {
                // 1. Cargar todos los sistemas
                const sistemasResponse = await getSistemas(1, 1000);
                const sistemasData = sistemasResponse.data || [];

                // 2. Encontrar el sistema secuAdmin por nombre (más flexible que por ID)
                const secuAdminSistema = sistemasData.find((s: any) => 
                    s.nombre?.toLowerCase().includes('secuadmin')
                );

                if (secuAdminSistema) {
                    // 3. Cargar las relaciones empresa-sistema-módulo para secuAdmin
                    const relacionesResponse = await getEmpresaSistemaModulos(1, 1000);
                    const relaciones = relacionesResponse.data || [];

                    // 4. Obtener los IDs de los módulos asignados a secuAdmin
                    const relacionesFiltradas = relaciones.filter((rel: any) => String(rel.idSistema) === String(secuAdminSistema.idSistema));
                    
                    const modulosIdsAsignados = relacionesFiltradas
                        .map((rel: any) => String(rel.idModulo || rel.id_modulo).trim());

                    // 5. Cargar opciones directamente de secuAdmin
                    const opcionesSecuAdmin = await getOpcionesPorSistema(secuAdminSistema.idSistema);

                    // 6. Filtrar solo opciones con ruta válida y crear menús independientes
                    const opcionesFiltradas = opcionesSecuAdmin
                        .filter((opcion: any) => {
                            const tieneRuta = opcion.ruta && opcion.ruta !== '#';
                            return tieneRuta || opcion.ruta === '/'; // Permitir rutas vacías que son "/"
                        })
                        .map((opcion: any) => ({
                            name: opcion.nombreAlias || opcion.nombre,
                            href: opcion.ruta && opcion.ruta !== '/' ? (opcion.ruta.startsWith('/') ? opcion.ruta : `/${opcion.ruta}`) : '/dashboard',
                            module: opcion.nombre,
                            isModulo: true,
                            moduloId: opcion.idOpcion
                        }));
                    // 7. Crear menús independientes
                    const menuItemsIndependientes = [
                        ...baseMenuItems,
                        ...opcionesFiltradas
                    ];

                    setSistemas(menuItemsIndependientes);
                } else {
                    setSistemas(baseMenuItems);
                }
            } catch (error) {
                console.error('❌ Error al cargar sistemas y opciones:', error);
                setSistemas(baseMenuItems);
            }
        };

        loadSistemasYModulos();
    }, [user?.id, isSuperAdmin, canAccessModule]);

    // Memorizar los menús para evitar recálculos
    const memoizedMenuItems = useMemo(() => {
        if (isSuperAdmin) {
            return sistemas;
        } else {
            // Usuario normal: filtrar menús según permisos
            const accessibleMenus = sistemas.filter(menu => {
                if (menu && typeof menu === 'object' && 'module' in menu) {
                    const menuObj = menu as MenuItem;
                    const hasAccess = canAccessModule(menuObj.module || '');
                    return hasAccess;
                }
                return true; // Los elementos ReactNode siempre se muestran
            });

            return accessibleMenus;
        }
    }, [isSuperAdmin, canAccessModule, sistemas]);

    useEffect(() => {
        if (user && !permissionsLoading) {
            setMenuItems(memoizedMenuItems);
            setLoading(false);
        } else if (!user) {
            // Si no hay usuario, limpiar menús
            setMenuItems([]);
            setLoading(false);
        }
    }, [user?.id, permissionsLoading, memoizedMenuItems]);

    const handleLogout = async () => {
        try {
            await logout();
            router.push('/login');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    const handleNavigation = (href: string) => {
        router.push(href);
    };

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleOpenPerfil = () => {
        setIsPerfilModalOpen(true);
        setIsDropdownOpen(false); // Cerrar el dropdown al abrir el perfil
    };

    const handleClosePerfil = () => {
        setIsPerfilModalOpen(false);
    };

    return (
        <header className="bg-white relative">
            <div className="flex items-center justify-between px-4 md:px-5 py-4 shadow-lg">
                <div className="flex items-center space-x-8">
                    <div className="px-2 md:px-5 flex justify-center">
                        <Image
                            src="/logov6.png"
                            alt="Logo de la empresa"
                            width={300}
                            height={100}
                            className="h-12 md:h-14 w-auto"
                            priority
                            quality={95}
                        />
                    </div>
                    <nav className={`${isMobileMenuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row absolute md:relative top-full left-0 w-full md:w-auto bg-white md:bg-transparent shadow-lg md:shadow-none z-50 space-y-2 md:space-y-0 md:space-x-8 px-4 md:px-20 py-4 md:py-0`}>
                        {loading ? (
                            <div className="flex items-center justify-center p-4">
                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-600"></div>
                            </div>
                        ) : menuItems.length === 0 ? (
                            <div className="text-gray-500 text-sm p-4">
                                No tienes acceso a menús. Contacta al administrador.
                            </div>
                        ) : (
                            menuItems.map((item, index) => {
                                // Si es un objeto MenuItem, renderizar como menú simple
                                if (item && typeof item === 'object' && 'name' in item && 'href' in item) {
                                    const isActive = pathname === item.href;
                                    return (
                                        <div key={item.href} className="relative flex items-center">
                                            <button
                                                onClick={() => handleNavigation(item.href)}
                                                className={`text-sm font-semibold transition-colors cursor-pointer ${isActive
                                                    ? 'text-[#FF5A2C]'
                                                    : 'text-[#10174B] hover:text-[#FF5A2C]'
                                                    }`}
                                            >
                                                {item.name}
                                            </button>
                                            {isActive && (
                                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#FF5A2C]"></div>
                                            )}
                                        </div>
                                    );
                                }

                                return null;
                            })
                        )}
                    </nav>
                </div>
                <div className="flex items-center space-x-4 relative">
                    <div className="relative">
                        <button className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
                            <div className="mr-3">
                                <span>
                                    {user?.username || 'No Usuario'}
                                </span>
                            </div>
                            <div>
                                {user?.avatar ? (
                                    <Image
                                        src={user.avatar.startsWith('http') ? user.avatar : `${process.env.IMAGENES_URL}${user.avatar}`}
                                        alt={`Avatar de ${user.username}`}
                                        width={32}
                                        height={32}
                                        className="rounded-full object-cover w-8 h-8"
                                        style={{ objectPosition: 'center' }}
                                    />
                                ) : (
                                    <div className="w-8 h-8 bg-[#FF5A2C] rounded-full flex items-center justify-center">
                                        <span className="text-white text-sm font-bold">
                                            {user?.username?.charAt(0).toUpperCase() || 'U'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </button>
                    </div>
                    <button
                        onClick={toggleDropdown}
                        className="text-gray-500 hover:text-orange cursor-pointer group"
                        title="Opciones"
                    >
                        <ChevronDown className="mr-4 h-5 w-5 text-inherit group-focus:text-orange-500" />
                    </button>
                </div>
            </div>

            {/* modal opciones */}
            {isDropdownOpen && (
                <div className="absolute right-0 top-full w-48 bg-white rounded-lg shadow-lg py-0 z-50 border-gray-100 overflow-hidden">
                    <ul className="py-0">
                        <li
                            className="px-4 py-3 text-sm text-gray-700 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                            onClick={handleOpenPerfil}
                        >
                            <UserRoundCog className="w-5 h-5 mr-2 text-inherit group-hover:text-white" />
                            Perfil
                        </li>
                        <li
                            className="px-4 py-3 text-sm text-gray-700 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                        >
                            <Settings className="w-5 h-5 mr-2 text-inherit group-hover:text-white" />
                            Configuración
                        </li>
                        <li
                            className="px-4 py-3 text-sm text-red-600 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                            onClick={handleLogout}
                        >
                            <LogOut color="red" className="w-5 h-5 mr-2 text-inherit group-hover:text-white" />
                            Cerrar sesión
                        </li>
                    </ul>
                </div>
            )}

            {/* Modal del perfil de usuario */}
            <PerfilUsuarioForm
                isOpen={isPerfilModalOpen}
                onClose={handleClosePerfil}
                user={{
                    id: user?.id || 0,
                    username: user?.username || '',
                    email: user?.email || '',
                    fullName: user?.username || '', // Puedes ajustar esto si tienes un campo fullName
                    phone: '', // Puedes ajustar esto si tienes un campo phone
                    address: '', // Puedes ajustar esto si tienes un campo address
                    avatar: user?.avatar || '',
                    createdAt: new Date().toISOString(), // Puedes ajustar esto si tienes un campo createdAt
                    idPersona: (user as any)?.idPersona || (user as any)?.id_persona || 0 // Agregar idPersona
                }}
            />
        </header>
    );
}