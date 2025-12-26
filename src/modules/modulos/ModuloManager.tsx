import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";

interface ModuloManagerProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  sistemaId: string;
}

export function ModuloManager({ open, onClose, onSubmit, sistemaId }: ModuloManagerProps) {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    icono: "box",
    es_activo: true,
    orden: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      ...form,
      idSistema: Number(sistemaId)
    };
    await onSubmit(formData);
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
            Registro de Módulos
          </DialogTitle>
          <p className="text-sm text-gray-500">
            Complete la información del módulo
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4 text-black">
          <label className="text-sm font-medium text-black">Nombre del módulo</label>
          <Input
            placeholder="Escriba el nombre del módulo"
            value={form.nombre}
            onChange={(e) =>
              setForm({ ...form, nombre: e.target.value })
            }
            required
          />
          <label className="text-sm font-medium text-black">Descripción</label>
          <Input
            placeholder="Descripción"
            value={form.descripcion}
            onChange={(e) =>
              setForm({ ...form, descripcion: e.target.value })}/>
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={form.es_activo}
              onCheckedChange={(v: boolean) =>
                setForm({ ...form, es_activo: v })}/>
            <label className="text-sm font-medium text-black">Activo</label>
          </div>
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
