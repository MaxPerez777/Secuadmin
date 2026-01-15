

import {
  MoreVertical,
  Pencil,
  Trash2,
  Box,
  Home,
  Users,
  Settings
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Opcion } from "@/types/opciones";

// Paleta de colores para opciones (diferente a módulos)
const colorPalettes = [
  { 
    bg: "from-indigo-50 to-blue-100", 
    icon: "text-indigo-600", 
    hover: "group-hover:text-indigo-700", 
    button: "text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50", 
    menu: "hover:text-indigo-500 hover:bg-indigo-100",
    ring: "ring-indigo-200"
  },
  { 
    bg: "from-cyan-50 to-teal-100", 
    icon: "text-cyan-600", 
    hover: "group-hover:text-cyan-700", 
    button: "text-cyan-600 hover:text-cyan-700 hover:bg-cyan-50", 
    menu: "hover:text-cyan-500 hover:bg-cyan-100",
    ring: "ring-cyan-200"
  },
  { 
    bg: "from-rose-50 to-pink-100", 
    icon: "text-rose-600", 
    hover: "group-hover:text-rose-700", 
    button: "text-rose-600 hover:text-rose-700 hover:bg-rose-50", 
    menu: "hover:text-rose-500 hover:bg-rose-100",
    ring: "ring-rose-200"
  },
  { 
    bg: "from-amber-50 to-yellow-100", 
    icon: "text-amber-600", 
    hover: "group-hover:text-amber-700", 
    button: "text-amber-600 hover:text-amber-700 hover:bg-amber-50", 
    menu: "hover:text-amber-500 hover:bg-amber-100",
    ring: "ring-amber-200"
  },
  { 
    bg: "from-emerald-50 to-green-100", 
    icon: "text-emerald-600", 
    hover: "group-hover:text-emerald-700", 
    button: "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50", 
    menu: "hover:text-emerald-500 hover:bg-emerald-100",
    ring: "ring-emerald-200"
  },
];

// Función para obtener color basado en el ID de la opción
const getOpcionColors = (opcionId: number) => {
  const index = opcionId % colorPalettes.length;
  return colorPalettes[index];
};

const icons = {
  box: Box,
  home: Home,
  users: Users,
  settings: Settings,
};

interface Props {
  opcion: Opcion;
  onEdit: () => void;
  onDelete: () => void;
}

export const OpcionCard = ({ opcion, onEdit, onDelete }: Props) => {
  const Icon = icons[opcion.icono as keyof typeof icons] || Box;
  const colors = getOpcionColors(opcion.idOpcion || 0);

  return (
    <div
      className={`relative border rounded-2xl p-5 bg-linear-to-br ${colors.bg} hover:shadow-2xl hover:shadow-gray-300/25 transition-all duration-500 transform hover:scale-102 hover:-translate-y-1 flex flex-col group backdrop-blur-sm border-white/40`}
      style={{ width: 200, height: 200 }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className={`absolute top-3 right-3 text-gray-400 rounded-full p-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:scale-110 backdrop-blur-sm bg-white/70`}>
            <MoreVertical className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90 cursor-pointer" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={`z-50 bg-white shadow-2xl rounded-2xl border border-gray-200 min-w-[170px] backdrop-blur-md ring-4 ring-white ${colors.ring}`}>
          <DropdownMenuItem onClick={onEdit} className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 focus:text-orange-700 focus:bg-orange-50 transition-all duration-300 py-2.5 px-3.5 font-medium cursor-pointer">
            <Pencil className="mr-2.5 h-4 w-4" color="orange" /> Editar
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onDelete}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 focus:text-red-700 focus:bg-red-50 transition-all duration-300 py-2.5 px-3.5 font-medium cursor-pointer"
          >
            <Trash2 className="mr-2.5 h-4 w-4" color="red"/> Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex justify-center items-center mb-3">
        <div className={`relative p-3 rounded-xl bg-white shadow-md ring-3 ring-white ${colors.ring} transition-all duration-400 group-hover:shadow-lg group-hover:scale-105`}>
          <div className="absolute inset-0 bg-linear-to-br ${colors.bg.replace('50', '100')} opacity-8 rounded-xl transition-opacity duration-400"></div>
          <Icon className={`relative h-9 w-9 ${colors.icon} transition-colors duration-300 group-hover:scale-105`} />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-1.5 min-h-0">
        <h4 className={`text-center font-semibold text-sm text-gray-900 ${colors.hover} transition-all duration-300 group-hover:scale-102 truncate px-1`}>{opcion.nombre}</h4>
        <p className="text-center text-xs text-gray-600 line-clamp-2 leading-tight group-hover:text-gray-700 transition-colors duration-300 px-1.5 overflow-hidden">
          {opcion.descripcion || "Sin descripción"}
        </p>
      </div>
    </div>
  );
}
