import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@mui/material";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modulo } from "@/types/modulos";
import EntityForm from "@/components/form/EntityForm";
import FormFieldWrapper from "@/components/form/FormFieldWrapper";

// Schema para validación
const moduloSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  icono: z.string(),
  es_activo: z.boolean(),
  orden: z.number(),
});

type ModuloFormValues = z.infer<typeof moduloSchema>;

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

  const [loading, setLoading] = useState(false);

  // Formulario con react-hook-form
  const form = useForm<ModuloFormValues>({
    resolver: zodResolver(moduloSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      icono: "box",
      es_activo: true,
      orden: 0,
    },
  });

  // 👉 Precargar datos si es edición
  useEffect(() => {
    if (modulo) {
      form.reset({
        nombre: modulo.nombre,
        descripcion: modulo.descripcion || "",
        icono: modulo.icono || "box",
        es_activo: modulo.es_activo,
        orden: modulo.orden || 0,
      });
    } else {
      form.reset({
        nombre: "",
        descripcion: "",
        icono: "box",
        es_activo: true,
        orden: 0,
      });
    }
  }, [modulo, open, form]);

  // onSubmit del formulario
  const handleFormSubmit = async (data: ModuloFormValues) => {
    try {
      setLoading(true);
      await onSubmit(data, modulo?.modulos_id);
      onClose();
    } catch (error) {
      console.error('Error al guardar módulo:', error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full md:min-w-[250px] max-h-[90vh] md:max-h-[110vh] overflow-y-auto">
        <EntityForm<ModuloFormValues>
          title={modulo ? "Editando Módulo: " + modulo.nombre : "Registrar Módulo"}
          form={form}
          onSubmit={handleFormSubmit}
          isEditing={!!modulo}
          isSubmitting={loading}
          onCancel={onClose}
        >
          <div className="space-y-2 p-2 md:p-4">
            {/* Nombre */}
            <FormFieldWrapper name="nombre" control={form.control} label="Nombre del Módulo">
              <Input
                type="text"
                className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                placeholder="Escriba el nombre del módulo"
                {...form.register("nombre")}
              />
            </FormFieldWrapper>

            {/* Descripción */}
            <FormFieldWrapper name="descripcion" control={form.control} label="Descripción">
              <textarea
                className="w-full min-h-[100px] md:min-h-[100px] rounded-md border p-2 text-sm md:text-base"
                placeholder="Descripción del módulo"
                {...form.register("descripcion")}
              />
            </FormFieldWrapper>

            {/* Orden / Activo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormFieldWrapper name="orden" control={form.control} label="N° Orden">
                <Input
                  type="number"
                  className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                  placeholder="0"
                  {...form.register("orden", { valueAsNumber: true })}
                />
              </FormFieldWrapper>

              <FormFieldWrapper name="es_activo" control={form.control} label="Activo">
                <div className="flex items-center gap-2 mt-2">
                  <Checkbox
                    checked={form.watch("es_activo") ?? true}
                    onChange={(event: any) =>
                      form.setValue("es_activo", event.target.checked)
                    }
                  />
                </div>
              </FormFieldWrapper>
            </div>
          </div>
        </EntityForm>
      </DialogContent>
    </Dialog>
  );
}
