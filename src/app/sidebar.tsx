import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaHome, FaBox, FaUsers, FaCog } from "react-icons/fa";

export default function Sidebar() {
    const router = useRouter();
    const menuItems = [
        { name: 'Dashboard', icon: FaHome, href: '/dashboard' },
        { name: 'Productos', icon: FaBox, href: '/productos' },
        { name: 'Personas', icon: FaBox, href: '/personas' },
        { name: 'Clientes', icon: FaUsers, href: '/clientes' },
        { name: 'Configuración', icon: FaCog, href: '/configuracion' },
    ];
    return (

        <div className="w-64 bg-white shadow-lg">
            <div className="p-4 border-b flex justify-center">
                <Image
                    src="/logov6.png"
                    alt="Logo de la empresa"
                    width={150}
                    height={50}
                    className="h-12 w-auto"
                    priority
                />
            </div>

            <nav className="mt-4">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = router.pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center px-6 py-3 text-sm font-medium ${isActive
                                ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <Icon className="w-5 h-5 mr-3" />
                            {item.name}
                            {item.name === 'Dashboard' && (
                                <span className="ml-auto bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                    1
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}