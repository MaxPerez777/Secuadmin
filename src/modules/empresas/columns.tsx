"use client"

import { ColumnDef } from "@tanstack/react-table"
import type { Empresa } from "@/types/empresas"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2 } from "lucide-react"

interface EmpresasColumnsProps {
  onEdit: (empresa: Empresa) => void
  onDelete: (empresa: Empresa) => void
  onView: (empresa: Empresa) => void
}

export const getEmpresasColumns = ({ onEdit, onDelete, onView }: EmpresasColumnsProps): ColumnDef<Empresa>[] => [
  {
    id: "rowNumber",
    header: "N°",
    cell: ({ row }) => (
      <span className="font-medium text-gray-600 text-sm">
        {row.index + 1}
      </span>
    ),
  },
  {
    accessorKey: "ruc",
    header: "RUC",
    cell: ({ row }) => (
      <span className="font-mono text-sm text-gray-800">
        {row.getValue("ruc")}
      </span>
    ),
  },
  {
    accessorKey: "razonSocial",
    header: "Razón social",
    cell: ({ row }) => (
      <div className="max-w-xs">
        <span className="font-medium text-gray-900 text-sm truncate block" title={row.getValue("razonSocial")}>
          {row.getValue("razonSocial")}
        </span>
      </div>
    ),
  },
 
  {
    accessorKey: "direccion",
    header: "Dirección",
    cell: ({ row }) => (
      <div className="max-w-xs">
        <span className="text-gray-700 text-sm truncate block" title={row.getValue("direccion")}>
          {row.getValue("direccion") || 'Sin dirección'}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "esActiva",
    header: "Estado",
    cell: ({ row }) => {
      const isActive = row.getValue("esActiva");
      return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
          isActive 
            ? "bg-green-100 text-green-800 border border-green-200" 
            : "bg-red-100 text-red-800 border border-red-200"
        }`}>
          <span className={`w-2 h-2 rounded-full mr-2 ${
            isActive ? "bg-green-600" : "bg-red-600"
          }`}></span>
          {isActive ? "Activo" : "Inactivo"}
        </span>
      )
    }
  },
  {
    id: "acciones",
    header: "Acciones",
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onView(row.original)}
          title="Ver detalles"
          className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-all duration-200 p-2 rounded-md"
        >
          <Eye className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(row.original)}
          title="Editar"
          className="text-amber-600 hover:text-amber-800 hover:bg-amber-50 transition-all duration-200 p-2 rounded-md"
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(row.original)}
          title="Eliminar"
          className="text-red-600 hover:text-red-800 hover:bg-red-50 transition-all duration-200 p-2 rounded-md"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    )
  },
]