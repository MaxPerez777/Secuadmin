"use client"

import { ColumnDef } from "@tanstack/react-table"
import type { Empresa } from "@/types/empresas"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2 } from "lucide-react"
import styles from './styles/columns.module.css';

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
      <span className={styles.rowNumber}>
        {row.index + 1}
      </span>
    ),
  },
  {
    accessorKey: "ruc",
    header: "RUC",
    cell: ({ row }) => (
      <span className={styles.ruc}>
        {row.getValue("ruc")}
      </span>
    ),
  },
  {
    accessorKey: "razonSocial",
    header: "Razón social",
    cell: ({ row }) => (
      <div className={styles.razonSocialContainer}>
        <span className={styles.razonSocial} title={row.getValue("razonSocial")}>
          {row.getValue("razonSocial")}
        </span>
      </div>
    ),
  },
 
  {
    accessorKey: "direccion",
    header: "Dirección",
    cell: ({ row }) => (
      <div className={styles.direccionContainer}>
        <span className={styles.direccion} title={row.getValue("direccion")}>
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
        <span className={`${styles.estado} ${isActive ? styles.estadoActivo : styles.estadoInactivo}`}>
          <span className={`${styles.estadoIndicator} ${isActive ? styles.estadoIndicatorActivo : styles.estadoIndicatorInactivo}`}></span>
          {isActive ? "Activo" : "Inactivo"}
        </span>
      )
    }
  },
  {
    id: "acciones",
    header: "Acciones",
    cell: ({ row }) => (
      <div className={styles.accionesContainer}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onView(row.original)}
          title="Ver detalles"
          className="transition-all duration-200 p-2 rounded-md cursor-pointer hover:bg-blue-50"
        >
          <Eye className="h-4 w-4" color="blue" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(row.original)}
          title="Editar"
          className="transition-all duration-200 p-2 rounded-md cursor-pointer hover:bg-orange-50"
        >
          <Pencil className="h-4 w-4" color="orange" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(row.original)}
          title="Eliminar"
          className="transition-all duration-200 p-2 rounded-md cursor-pointer hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" color="red" />
        </Button>
      </div>
    )
  },
]