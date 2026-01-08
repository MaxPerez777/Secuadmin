import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { Opcion } from "@/types/opciones";

interface OpcionManagerProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any, id?: number) => Promise<void>;
  sistemaId: string;
  opcion?: Opcion | null;
}

interface RelacionModulo {
  id_empresa_sistema_modulo: number;
  id_modulo: number;
  nombre: string;
}

interface OpcionForm {
  nombre: string;
  descripcion: string;
  icono: string;
  es_activo: boolean;
  nombre_alias: string;
  ruta: string;
  id_empresa_sistema_modulo?: number;
}

export function OpcionManager({
  open,
  onClose,
  onSubmit,
  sistemaId,
  opcion,
}: OpcionManagerProps) {

  const [form, setForm] = useState<OpcionForm>({
    nombre: "",
    descripcion: "",
    icono: "box",
    es_activo: true,
    nombre_alias: "",
    ruta: "",
  });

  const [modulosDisponibles, setModulosDisponibles] = useState<RelacionModulo[]>([]);
  const [moduloSeleccionado, setModuloSeleccionado] = useState<string>("");

  // 👉 Cargar módulos disponibles para este sistema
  useEffect(() => {
    if (open && sistemaId) {
      const cargarModulos = async () => {
        try {
          const response = await fetch(`/api/proxy?service=config&path=empresa-sistema-modulo&id_sistema=${sistemaId}`, {
            credentials: 'include',
            headers: { 'Accept': 'application/json' },
          });
          
          if (response.ok) {
            const data = await response.json();
            setModulosDisponibles(data.data || []);
          }
        } catch (error) {
          console.error('Error al cargar módulos:', error);
        }
      };
      
      cargarModulos();
    }
  }, [open, sistemaId]);

  // 👉 Precargar datos si es edición
  useEffect(() => {
    if (opcion) {
      setForm({
        nombre: opcion.nombre,
        descripcion: opcion.descripcion || "",
        icono: opcion.icono || "box",
        es_activo: opcion.esActivo,
        nombre_alias: (opcion as any).nombreAlias || "",
        ruta: (opcion as any).ruta || "",
      });
    } else {
      setForm({
        nombre: "",
        descripcion: "",
        icono: "box",
        es_activo: true,
        nombre_alias: "",
        ruta: "",
      });
    }
  }, [opcion, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form, opcion?.idOpcion);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-black">
            {opcion ? "Editar Opción" : "Registro de Opciones"}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            {opcion ? "Modifique la información de la opción" : "Complete la información para crear una nueva opción"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4 text-black ">
          <label className="text-sm font-medium text-black ">Nombre de la Opción</label>
          <Input
            className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Escriba el nombre de la opción"
            value={form.nombre}
            onChange={(e) =>
              setForm({ ...form, nombre: e.target.value })
            }
            required
          />

          {/* 👉 Selector de Módulo */}
          <label className="text-sm font-medium text-black mt-4">Módulo</label>
          <select
            className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            value={moduloSeleccionado}
            onChange={(e) => {
              setModuloSeleccionado(e.target.value);
              const modulo = modulosDisponibles.find(m => String(m.id_empresa_sistema_modulo) === e.target.value);
              if (modulo) {
                setForm({ ...form, id_empresa_sistema_modulo: modulo.id_empresa_sistema_modulo });
              }
            }}
            required
          >
            <option value="">Seleccione un módulo...</option>
            {modulosDisponibles.map((modulo) => (
              <option key={modulo.id_empresa_sistema_modulo} value={String(modulo.id_empresa_sistema_modulo)}>
                {modulo.nombre}
              </option>
            ))}
          </select>

          <label className="text-sm font-medium text-black mt-4">Nombre Alias (opcional)</label>
          <Input
            className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Alias para mostrar en el menú"
            value={form.nombre_alias}
            onChange={(e) =>
              setForm({ ...form, nombre_alias: e.target.value })
            }
          />

          <label className="text-sm font-medium text-black mt-4">Ruta</label>
          <Input
            className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="/ruta-de-la-opcion"
            value={form.ruta}
            onChange={(e) =>
              setForm({ ...form, ruta: e.target.value })
            }
          />

          <label className="text-sm font-medium  text-black">Descripción</label>
          <Input
           className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Descripción"
            value={form.descripcion}
            onChange={(e) =>
              setForm({ ...form, descripcion: e.target.value })}/>

          <div className="flex items-end gap-6">
          {/* Activo */}
          <div className="flex items-center gap-2 pb-1">
            <Checkbox
              checked={form.es_activo}
              onCheckedChange={(v: boolean) =>
                setForm({ ...form, es_activo: v })
              }
            />
            <label className="text-sm font-medium text-black">Activo</label>
          </div>
        </div>  
          <div className="flex justify-center gap-4 pt-4 ">
            <Button type="submit" className="bg-[#10174B] text-white px-8 text-lg w-[150px] h-[40px]">
              Guardar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="text-red-500 border-red-500 text-lg w-[150px] h-[40px]">
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
