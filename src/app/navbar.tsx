import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { ChevronDown, User, UserRoundCog, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { colors } from "@mui/material";
import { useState } from "react";

export default function Navbar() {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const router = useRouter();
    const { logout } = useAuth();
    const pathname = usePathname();
    const menuItems = [
        { name: 'Home', href: '/dashboard' },
        { name: 'Empresas', href: '/empresas'},
        { name: 'Sistemas', href: '/sistemas' },
        { name: 'Módulos', href: '/modulos' },
        { name: 'Opciones', href: '/opciones' },
        { name: "Usuarios", href: '/usuarios' },
        { name: 'Configuraciones', href: '/configuracion' },
    ];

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

    return (
        <header className="bg-white relative">
            <div className="flex items-center justify-between px-5 py-4 shadow-lg">
                
                <div className="flex items-center space-x-8">
                    <div className="px-5 flex justify-center">
                        <Image
                            src="/logov6.png"
                            alt="Logo de la empresa"
                            width={150}
                            height={50}
                            className="h-15 w-auto"
                            priority
                        />  
                    </div>
                    <nav className="hidden md:flex space-x-8 px-20">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.href;
                        
                            return (
                                <div key={item.href} className="relative h-hull flex items-center">
                                    <button
                                    onClick={() => handleNavigation(item.href)}
                                    className={`text-sm font-semibold transition-colors cursor-pointer ${
                                    isActive 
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
                        })}
                    </nav>
                </div>
                <div className="flex items-center space-x-4 relative">
                    <div className="relative">
                        <button className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
                            <span>Admin</span>
                            <User className="ml-2 h-6 w-6" />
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
                        >
                            <UserRoundCog className="w-5 h-5 mr-2 text-inherit group-hover:text-white!"/>
                            Perfil
                        </li>
                        <li
                            className=" px-4 py-3 text-sm text-gray-700 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                        >
                            <Settings className="w-5 h-5 mr-2 text-inherit group-hover:text-white!"/>
                            Configuración
                        </li>
                        <li
                            className=" px-4 py-3 text-sm text-red-600 hover:bg-orange-light hover:text-white cursor-pointer flex items-center group"
                            onClick={handleLogout}
                        >
                            <LogOut color="red" className="w-5 h-5 mr-2 text-inherit group-hover:text-white!"/>
                            Cerrar sesión
                        </li> 
                    </ul>
                </div>
            )}
        </header>
    );
}