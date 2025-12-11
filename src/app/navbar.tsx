import { FaChevronDown, FaSignOutAlt } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { Link } from "lucide-react";

export default function Navbar() {

    const router = useRouter();
    const menuItems = [
        { name: 'Home', href: '/' },
        { name: 'Empresas', href: '/empresas' },
        { name: 'Sistemas', href: '/sistemas' },
        { name: 'Módulos', href: '/clientes' },
        { name: 'Opciones', href: '/opciones' },
        { name: "Usuarios", href: '/usuarios'},
        { name: 'Configuraciones', href: '/configuracion'},
    ];
    return (
       
        < header className = "bg-white shadow-sm" >
            
            <div className="flex items-center justify-between px-6 py-4">
                <h2 className="text-lg font-medium text-gray-900">Dashboard</h2>
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <button className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
                            <span>Admin</span>
                            <FaChevronDown className="ml-2 h-4 w-4" />
                        </button>
                    </div>
                    <button className="text-gray-500 hover:text-gray-700">
                        <FaSignOutAlt className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </header >
    );
}