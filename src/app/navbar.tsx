'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { ChevronDown, User, UserRoundCog, Settings, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from '@/hooks/usePermissions';
import PerfilUsuarioForm from '@/modules/perfilUsuario/perfilUsuarioForm';

export default function Navbar() {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [menuItems, setMenuItems] = useState<Array<{ name: string; href: string }>>([]);
    const [loading, setLoading] = useState(true);
    const [isPerfilModalOpen, setIsPerfilModalOpen] = useState(false);
    const router = useRouter();
    const { logout, user } = useAuth();
    const { canAccessModule, isSuperAdmin, loading: permissionsLoading } = usePermissions();
    const pathname = usePathname();

    // Menú base siempre visible
    const baseMenuItems = [
        { name: 'Home', href: '/dashboard' },
    ];

    // Menús disponibles con sus módulos correspondientes
    const availableMenus = [
        { name: 'Empresas', href: '/empresas', module: 'Empresas' },
        { name: 'Sistemas', href: '/sistemas', module: 'Sistemas' },
        { name: 'Módulos', href: '/modulos', module: 'Módulos' },
        { name: 'Opciones', href: '/opciones', module: 'Opciones' },
        { name: 'Usuarios', href: '/usuarios', module: 'Usuarios' },
        { name: 'Configuraciones', href: '/configuracion', module: 'Configuraciones' },
    ];

    // Memorizar los menús para evitar recálculos
    const memoizedMenuItems = useMemo(() => {
        if (isSuperAdmin) {
            return [...baseMenuItems, ...availableMenus];
        } else {
            // Usuario normal: filtrar menús según permisos
            const accessibleMenus = availableMenus.filter(menu => {
                const hasAccess = canAccessModule(menu.module);
                return hasAccess;
            });

            return [...baseMenuItems, ...accessibleMenus];
        }
    }, [isSuperAdmin, canAccessModule]);

    useEffect(() => {
        if (user && !permissionsLoading) {
            setMenuItems(memoizedMenuItems);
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
    }

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    }

    const handleOpenPerfil = () => {
        setIsPerfilModalOpen(true);
        setIsDropdownOpen(false); // Cerrar el dropdown al abrir el perfil
    }

    const handleClosePerfil = () => {
        setIsPerfilModalOpen(false);
    }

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
                    <button
                        onClick={toggleMobileMenu}
                        className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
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
                            menuItems.map((item: { name: string; href: string }) => {
                                const isActive = pathname === item.href;

                                return (
                                    <div key={item.href} className="relative h-hull flex items-center">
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
                                        src={user.avatar}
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
                        <ChevronDown className="mr-4 h-5 w-5 text-inherit group-focus:text-orange-500!" />
                    </button>
                </div>
            </div>

            {/* modal opciones */}
            {isDropdownOpen && (
                <div className="absolute right-0 top-full w-48 bg-white rounded-lg shadow-lg py-0 z-50  border-gray-100 overflow-hidden" >
                    <ul className="py-0">
                        <li
                            className=" px-4 py-3 text-sm text-gray-700 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                            onClick={handleOpenPerfil}
                        >
                            <UserRoundCog className="w-5 h-5 mr-2 text-inherit group-hover:text-white!" />
                            Perfil
                        </li>
                        <li
                            className=" px-4 py-3 text-sm text-gray-700 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                        >
                            <Settings className="w-5 h-5 mr-2 text-inherit group-hover:text-white!" />
                            Configuración
                        </li>
                        <li
                            className=" px-4 py-3 text-sm text-red-600 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                            onClick={handleLogout}
                        >
                            <LogOut color="red" className="w-5 h-5 mr-2 text-inherit group-hover:text-white!" />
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