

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

  return (
    <div
      className="relative border rounded-xl p-3 bg-white hover:shadow-md transition flex flex-col"
      style={{ width: 200, height: 200 }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="absolute top-2 right-2 rounded-full bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer z-10}"
            onClick={(e) => e.stopPropagation()}>
            <MoreVertical className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-/[9999] bg-white shadow-lg rounded-md border border-gray-200">
          <DropdownMenuItem onClick={onEdit} className="text-[#313A71] focus:text-[#313A71]">
            <Pencil className="mr-2 h-4 w-4" /> Editar
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onDelete}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex justify-center mt-6 mb-2">
        <Icon className="h-10 w-10 text-gray-500" />
      </div>

      <h4 className="text-center font-semibold text-sm text-black">{opcion.nombre}</h4>
      <p className="text-center text-xs text-gray-500 line-clamp-2">
        {opcion.descripcion || "Sin descripción"}
      </p>
    </div>
  );
}
