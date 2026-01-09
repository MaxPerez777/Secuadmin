"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@mui/material";
import EntityForm from "@/components/form/EntityForm";
import FormFieldWrapper from "@/components/form/FormFieldWrapper";
import { toast } from "@/components/ui/use-toast";

// Schema para crear opción y asignación en un solo paso
const opcionAsignacionSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  icono: z.string().optional(),
  es_activo: z.boolean(),
  id_empresa_sistema_modulo: z.number().min(0, "Debe seleccionar un módulo"),
  nombre_alias: z.string().optional(),
  ruta: z.string().optional(),
});

type OpcionAsignacionFormValues = z.infer<typeof opcionAsignacionSchema>;

interface OpcionAsignacionManagerProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  modulosDisponibles: any[];
  opcionEditando?: any;
  moduloPreseleccionado?: number; // Nuevo prop para el módulo actual
}

export function OpcionAsignacionManager({
  open,
  onClose,
  onSubmit,
  modulosDisponibles,
  opcionEditando,
  moduloPreseleccionado
}: OpcionAsignacionManagerProps) {
  const form = useForm({
    resolver: zodResolver(opcionAsignacionSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      icono: "box",
      es_activo: true,
      id_empresa_sistema_modulo: 0,
      nombre_alias: "",
      ruta: "",
    },
  });

  useEffect(() => {
    console.log('🔍 useEffect en OpcionAsignacionManager:', {
      opcionEditando,
      open,
      moduloPreseleccionado
    });
    
    console.log('🔍 Datos completos de opcionEditando:', JSON.stringify(opcionEditando, null, 2));
    
    if (opcionEditando) {
      const resetValues = {
        nombre: opcionEditando.nombre || "",
        descripcion: opcionEditando.descripcion || "",
        icono: opcionEditando.icono || "box",
        es_activo: opcionEditando.esActivo ?? true,
        id_empresa_sistema_modulo: opcionEditando.id_empresa_sistema_modulo || 0,
        nombre_alias: opcionEditando.nombre_alias || opcionEditando.nombre || "",
        ruta: opcionEditando.ruta ? opcionEditando.ruta.replace(/^\//, '') : "",
      };
      
      console.log('🔍 Valores que se van a resetear:', resetValues);
      form.reset(resetValues);
    } else {
      // Limpiar formulario cuando no hay edición, pero preseleccionar el módulo actual
      const resetValues = {
        nombre: "",
        descripcion: "",
        icono: "box",
        es_activo: true,
        id_empresa_sistema_modulo: moduloPreseleccionado || 0,
        nombre_alias: "",
        ruta: "",
      };
      
      console.log('🔍 Reset values:', resetValues);
      form.reset(resetValues);
    }
  }, [opcionEditando, form, open, moduloPreseleccionado]);

  const handleSubmit = async (data: OpcionAsignacionFormValues) => {
    console.log('🔍 Datos del formulario:', data);
    console.log('🔍 id_empresa_sistema_modulo:', data.id_empresa_sistema_modulo);
    console.log('🔍 Tipo de id_empresa_sistema_modulo:', typeof data.id_empresa_sistema_modulo);
    
    // Agregar / automáticamente si la ruta no tiene el prefijo
    const datosConRuta = {
      ...data,
      ruta: data.ruta && !data.ruta.startsWith('/') ? `/${data.ruta}` : data.ruta
    };
    
    console.log('🔍 Datos con ruta corregida:', datosConRuta);
    
    try {
      await onSubmit(datosConRuta);
      onClose();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <EntityForm
          title={opcionEditando ? "Editar Opción y Asignación" : "Crear Opción y Asignación"}
          form={form}
          onSubmit={handleSubmit}
          onCancel={onClose}
          submitButtonText={opcionEditando ? "Actualizar" : "Crear y Asignar"}
          isEditing={!!opcionEditando}
        >
          <div className="space-y-6 p-2 md:p-4">
            {/* Sección: Datos de la Opción */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h3 className="font-bold mb-4 text-lg text-navy">Datos de la Opción</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormFieldWrapper name="nombre" control={form.control} label="Nombre de la Opción">
                  <Input
                    type="text"
                    className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                    placeholder="Ej: Gestionar Usuarios"
                    {...form.register("nombre")}
                  />
                </FormFieldWrapper>

                <FormFieldWrapper name="icono" control={form.control} label="Icono">
                  <Input
                    type="text"
                    className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                    placeholder="Ej: users"
                    {...form.register("icono")}
                  />
                </FormFieldWrapper>
              </div>

              <FormFieldWrapper name="descripcion" control={form.control} label="Descripción">
                <textarea
                  className="w-full h-20 md:h-24 rounded-md border bg-background px-3 py-2 text-sm md:text-base resize-none"
                  placeholder="Descripción de la opción..."
                  {...form.register("descripcion")}
                />
              </FormFieldWrapper>

              <FormFieldWrapper name="es_activo" control={form.control} label="Activo">
                <Checkbox
                  checked={form.watch("es_activo")}
                  onChange={(e: any) => form.setValue("es_activo", e.target.checked)}
                  color="primary"
                />
              </FormFieldWrapper>
            </div>

            {/* Sección: Datos de Asignación */}
            <div className="border rounded-lg p-4 bg-blue-50">
              <h3 className="font-bold mb-4 text-lg text-navy">Datos de Asignación</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormFieldWrapper 
                  name="id_empresa_sistema_modulo" 
                  control={form.control} 
                  label="Módulo de Asignación"
                >
                  <div>
                    <Input
                      type="text"
                      className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-gray-100 px-3 text-sm md:text-base cursor-not-allowed"
                      value={
                        (opcionEditando as any)?.moduloNombre || 
                        modulosDisponibles.find(m => m.id_empresa_sistema_modulo === form.watch("id_empresa_sistema_modulo"))?.nombre || 
                        "No hay módulo seleccionado"
                      }
                      disabled
                      readOnly
                    />
                    <input
                      type="hidden"
                      {...form.register("id_empresa_sistema_modulo")}
                    />
                  </div>
                </FormFieldWrapper>

                <FormFieldWrapper name="nombre_alias" control={form.control} label="Nombre Alias (opcional)">
                  <Input
                    type="text"
                    className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                    placeholder="Alias para mostrar en menú"
                    {...form.register("nombre_alias")}
                  />
                </FormFieldWrapper>
              </div>

              <FormFieldWrapper name="ruta" control={form.control} label="Nombre de la Ruta (opcional)">
                <div className="flex items-center">
                  <span className="text-gray-600 font-medium mr-2">/</span>
                  <Input
                    type="text"
                    className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                    placeholder="ruta-de-la-opcion"
                    {...form.register("ruta")}
                  />
                </div>
              </FormFieldWrapper>

              <div className="mt-4 p-3 bg-yellow-50 rounded border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  <strong>ℹ️ Nota:</strong> Al guardar, se creará la opción y se asignará automáticamente 
                  al módulo seleccionado con el alias y ruta especificados.
                </p>
              </div>
            </div>
          </div>
        </EntityForm>
      </DialogContent>
    </Dialog>
  );
}
