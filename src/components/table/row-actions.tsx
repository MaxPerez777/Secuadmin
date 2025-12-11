import { Row } from '@tanstack/react-table'
import { Button } from '@/components/ui/button';
import { Eye, Pencil, Trash, Fingerprint } from "lucide-react"

interface DatatableRowActionsProps<TData> {
  row: Row<TData>
  onView?: (value: TData) => void
  onEdit?: (value: TData) => void
  onDelete?: (value: TData) => void
  onFingerprint?: (value: TData) => void
  canView?: boolean
  canEdit?: boolean
  canDelete?: boolean
  canFingerprint?: boolean
}

const DatatableRowActions = <TData,>({
  row,
  onView,
  onEdit,
  onDelete,
  onFingerprint,
  canView = true,
  canEdit = true,
  canDelete = true,
  canFingerprint = true
}: DatatableRowActionsProps<TData>) => {
  return (
    <div className="flex items-center space-x-1">
      {canView && onView && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onView(row.original)}
          title="Ver"
          className="h-8 w-8 p-0"
        >
          <Eye className="h-4 w-4 text-blue-500" />
        </Button>
      )}
      {canEdit && onEdit && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(row.original)}
          title="Editar"
          className="h-8 w-8 p-0 bg-yellow-500"
        >
          <Pencil className="h-4 w-4 text-yellow-500:important" />
        </Button>
      )}
      {canFingerprint && onFingerprint && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onFingerprint(row.original)}
          title="Registrar huella"
          className="h-8 w-8 p-0 bg-green-500"
        >
          <Fingerprint style={{ color: '#059669' }} className="h-4 w-4" />
        </Button>
      )}
      {canDelete && onDelete && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(row.original)}
          title="Eliminar"
          className="h-8 w-8 p-0 bg-red-500 text-white"
        >
          <Trash className="h-4 w-4 text-amber-200" />
        </Button>
      )}
     
    </div>
  )
}

export default DatatableRowActions
