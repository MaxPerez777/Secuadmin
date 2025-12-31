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

interface Props {
  modulo: Modulo;
  onEdit: () => void;
  onDelete: () => void;
}

export function ModuloCard({ modulo, onEdit, onDelete }: Props) {
  const Icon = icons[modulo.icono as keyof typeof icons] || Box;

  return (
    <div
      className="relative border rounded-xl p-3 bg-white hover:shadow-md transition flex flex-col"
      style={{ width: 200, height: 200 }}
    >
      <span
        className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full ${
          modulo.es_activo
            ? "bg-blue-100 text-blue-700"
            : "bg-gray-200 text-gray-600"
        }`}
      >
        {modulo.es_activo ? "Activo" : "Inactivo"}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="absolute top-2 right-2 text-gray-400">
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

      <h4 className="text-center font-semibold text-sm text-black">{modulo.nombre}</h4>
      <p className="text-center text-xs text-gray-500 line-clamp-2">
        {modulo.descripcion || "Sin descripción"}
      </p>
    </div>
  );
}
