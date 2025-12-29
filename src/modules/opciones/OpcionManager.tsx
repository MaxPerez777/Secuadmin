import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";

interface OpcionManagerProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  sistemaId: string;
}

export function OpcionManager({ open, onClose, onSubmit, sistemaId }: OpcionManagerProps) {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    icono: "box",
    es_activo: true,
    orden: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
    setForm({ 
      nombre: "", 
      descripcion: "", 
      icono: "box", 
      es_activo: true,
      orden: 0
    });
  };
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-black">
            Registro de Opciones
          </DialogTitle>
          <p className="text-sm text-gray-500">
            Complete la información de la opción
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4 text-black ">
          <label className="text-sm font-medium text-black ">Nombre del módulo</label>
          <Input
            className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Escriba el nombre de la opción"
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
