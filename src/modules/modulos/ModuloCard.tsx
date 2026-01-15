import {
  MoreVertical,
  Pencil,
  Trash2,
  Box,
  Home,
  Users,
  Settings,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Modulo } from "@/types/modulos";

const icons = {
  box: Box,
  home: Home,
  users: Users,
  settings: Settings,
};

// Paleta de colores formales y modernos para módulos
const colorPalettes = [
  { 
    bg: "from-slate-50 to-gray-100", 
    icon: "text-slate-700", 
    hover: "group-hover:text-slate-800", 
    button: "text-slate-700 hover:text-slate-800 hover:bg-slate-50", 
    menu: "hover:text-slate-600 hover:bg-slate-100",
    ring: "ring-slate-200"
  },
  { 
    bg: "from-blue-50 to-slate-100", 
    icon: "text-blue-700", 
    hover: "group-hover:text-blue-800", 
    button: "text-blue-700 hover:text-blue-800 hover:bg-blue-50", 
    menu: "hover:text-blue-600 hover:bg-blue-100",
    ring: "ring-blue-200"
  },
  { 
    bg: "from-emerald-50 to-teal-100", 
    icon: "text-emerald-700", 
    hover: "group-hover:text-emerald-800", 
    button: "text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50", 
    menu: "hover:text-emerald-600 hover:bg-emerald-100",
    ring: "ring-emerald-200"
  },
  { 
    bg: "from-violet-50 to-purple-100", 
    icon: "text-violet-700", 
    hover: "group-hover:text-violet-800", 
    button: "text-violet-700 hover:text-violet-800 hover:bg-violet-50", 
    menu: "hover:text-violet-600 hover:bg-violet-100",
    ring: "ring-violet-200"
  },
  { 
    bg: "from-rose-50 to-pink-100", 
    icon: "text-rose-700", 
    hover: "group-hover:text-rose-800", 
    button: "text-rose-700 hover:text-rose-800 hover:bg-rose-50", 
    menu: "hover:text-rose-600 hover:bg-rose-100",
    ring: "ring-rose-200"
  },
  { 
    bg: "from-amber-50 to-orange-100", 
    icon: "text-amber-700", 
    hover: "group-hover:text-amber-800", 
    button: "text-amber-700 hover:text-amber-800 hover:bg-amber-50", 
    menu: "hover:text-amber-600 hover:bg-amber-100",
    ring: "ring-amber-200"
  },
];

// Función para obtener color basado en el ID del módulo
const getModuleColors = (moduleId: number) => {
  const index = moduleId % colorPalettes.length;
  return colorPalettes[index];
};

interface Props {
  modulo: Modulo;
  onEdit: () => void;
  onDelete: () => void;
}

export function ModuloCard({ modulo, onEdit, onDelete }: Props) {
  const Icon = icons[modulo.icono as keyof typeof icons] || Box;
  const colors = getModuleColors(modulo.modulos_id || 0);

  return (
    <div
      className={`relative border rounded-2xl p-6 bg-linear-to-br ${colors.bg} hover:shadow-2xl hover:shadow-gray-300/30 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 flex flex-col group backdrop-blur-sm border-white/50`}
      style={{ width: 220, height: 220 }}
    >
      <span
        className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full font-medium transition-all duration-200 ${
          modulo.es_activo
            ? "bg-linear-to-r from-green-100 to-emerald-100 text-green-700 border border-green-200 shadow-sm"
            : "bg-linear-to-r from-gray-100 to-slate-100 text-gray-600 border border-gray-200"
        }`}
      >
        {modulo.es_activo ? "Activo" : "Inactivo"}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className={`absolute top-4 right-4 text-gray-400 rounded-full p-2 transition-all duration-300 group-hover:opacity-100 group-hover:scale-110 backdrop-blur-sm bg-white/80`}>
            <MoreVertical className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90 cursor-pointer" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={`z-50 bg-white shadow-2xl rounded-2xl border border-gray-200 min-w-[180px] backdrop-blur-md ring-4 ring-orange-200`}>
          <DropdownMenuItem onClick={onEdit} className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 focus:text-orange-700 focus:bg-orange-50 transition-all duration-300 py-3 px-4 font-medium cursor-pointer">
            <Pencil className="mr-3 h-4 w-4" color="orange" /> Editar
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onDelete}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 focus:text-red-700 focus:bg-red-50 transition-all duration-300 py-3 px-4 font-medium cursor-pointer"
          >
            <Trash2 className="mr-3 h-4 w-4" color="red"/> Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex justify-center items-center mb-4">
        <div className={`relative p-4 rounded-2xl bg-white shadow-lg ring-4 ring-white ${colors.ring} transition-all duration-500 group-hover:shadow-xl group-hover:scale-110`}>
          <div className="absolute inset-0 bg-linear-to-br ${colors.bg.replace('50', '100')} opacity-10 rounded-2xl transition-opacity duration-500"></div>
          <Icon className={`relative h-12 w-12 ${colors.icon} transition-colors duration-300 group-hover:scale-110`} />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-2 min-h-0">
        <h4 className={`text-center font-bold text-base text-gray-900 ${colors.hover} transition-all duration-300 group-hover:scale-105 truncate px-1`}>{modulo.nombre}</h4>
        <p className="text-center text-xs text-gray-600 line-clamp-2 leading-tight group-hover:text-gray-700 transition-colors duration-300 px-2 overflow-hidden">
          {modulo.descripcion || "Sin descripción"}
        </p>
      </div>
    </div>
  );
}
