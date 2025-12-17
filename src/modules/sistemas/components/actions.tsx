import { Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sistema } from "@/types/sistemas";

interface ActionsProps {
  sistema: Sistema;
  onEdit: (sistema: Sistema) => void;
  onDelete: (sistema: Sistema) => void
}

export function Actions({ sistema, onEdit, onDelete }: ActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button 
          className="absolute top-2 right-2 p-1 rounded-full bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="h-5 w-5 text-gray-900"
          >
            <circle cx="12" cy="12" r="1" />
            <circle cx="12" cy="5" r="1" />
            <circle cx="12" cy="19" r="1" />
          </svg>
          <span className="sr-only">Opciones Sistema</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-37 p-0 m-0 border border-gray-200 shadow-lg rounded-md bg-white"
      >
        <DropdownMenuItem 
          className="flex items-center gap-2 px-3 py-2 text-sm text-navy rounded-md cursor-pointer hover:bg-blue-50"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(sistema);
          }}
        >
          <Pencil className="h-4 w-4" color="navy" />
          <span>Editar sistema</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 rounded-md cursor-pointer hover:bg-red-50"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(sistema);
          }}
        >
          <Trash2 className="h-4 w-4" color="red" />
          <span>Eliminar sistema</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
