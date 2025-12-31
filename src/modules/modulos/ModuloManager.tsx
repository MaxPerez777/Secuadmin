import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { Modulo } from "@/types/modulos";

interface ModuloManagerProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any, id?: number) => Promise<void>;
  sistemaId: string;
  modulo?: Modulo | null;
}

export function ModuloManager({
  open,
  onClose,
  onSubmit,
  sistemaId,
  modulo,
}: ModuloManagerProps) {

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    icono: "box",
    es_activo: true,
    orden: 0,
  });

  // 👉 Precargar datos si es edición
  useEffect(() => {
    if (modulo) {
      setForm({
        nombre: modulo.nombre,
        descripcion: modulo.descripcion || "",
        icono: modulo.icono || "box",
        es_activo: modulo.es_activo,
        orden: modulo.orden || 0,
      });
    } else {
      setForm({
        nombre: "",
        descripcion: "",
        icono: "box",
        es_activo: true,
        orden: 0,
      });
    }
  }, [modulo, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form, modulo?.modulos_id);
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-black">
            {modulo ? "Editar Módulo" : "Registro de Módulos"}
          </DialogTitle>
          <p className="text-sm text-gray-500">
            {modulo ? "Modifique la información del módulo" : "Complete la información del módulo"}
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4 text-black ">
          <label className="text-sm font-medium text-black ">Nombre del módulo</label>
          <Input
            className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Escriba el nombre del módulo "
            value={form.nombre}
            onChange={(e) =>
              setForm({ ...form, nombre: e.target.value })
            }
            required
          />
          <label className="text-sm font-medium  text-black">Descripción</label>
          <Input
           className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Descripción"
            value={form.descripcion}
            onChange={(e) =>
              setForm({ ...form, descripcion: e.target.value })}/>

          <div className="flex items-end gap-6">
          {/* Orden */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-black">N° Orden</label>
            <Input
              className="h-10 w-20 rounded-md border border-black bg-white px-2 text-sm text-gray-900 text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={form.orden}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setForm({ ...form, orden: value === "" ? 0 : Number(value) });
              }}
            />
          </div>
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
    
        {/*  <label className="text-sm font-medium text-black">Orden</label>
          <div className="flex pt-4 ">    
            <Input
              className="h-10 w-20 rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Orden"
              value={form.orden}
              onChange={(e) =>
                setForm({ ...form, orden: Number(e.target.value) })}/>
          </div>
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={form.es_activo}
              onCheckedChange={(v: boolean) =>
                setForm({ ...form, es_activo: v })}/>
            <label className="text-sm font-medium text-black">Activo</label>
          </div> */}        
          <div className="flex justify-center gap-4 pt-4">
            <Button type="submit" className="bg-blue-900 text-white px-8">
              Guardar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="text-red-500 border-red-500">
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
