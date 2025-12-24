"use client"

import React, { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { UseFormReturn, FieldValues } from "react-hook-form";

interface EntityFormProps<T extends FieldValues> {
  title: string;
  titleClassName?: string;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => Promise<void>;
  isEditing: boolean;
  children: ReactNode;
  onCancel?: () => void;
  submitButtonText?: string;
  cancelButtonText?: string;
  isSubmitting?: boolean;
  submitButtonDisabled?: boolean;
  submitTooltip?: string;
  asigned?: boolean;
  asignedButtonText?: string;
}

/**
 * Componente genérico para formularios de entidades CRUD
 * Proporciona una estructura consistente con título, contenido y botones de acción
 */
export default function EntityForm<T extends FieldValues>({
  title,
  titleClassName,
  form,
  onSubmit,
  isEditing,
  children,
  onCancel,
  asigned,
  submitButtonText,
  cancelButtonText = "Cancelar",
  asignedButtonText = "Asignar",
  isSubmitting = false,
  submitButtonDisabled = false,
  submitTooltip,
}: EntityFormProps<T>): React.ReactElement {
  return (
    <div className="p-2 max-w-3xl mx-auto w-full">
      <h2 className={titleClassName || "text-2xl font-bold mb-8 text-black pb-0"}>
        {title}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(async (data) => {
          try {
            await onSubmit(data);
          } catch (error) {
            console.error('Error in form submission:', error);
          }
        })} className="space-y-6">
          {/* Contenido del formulario (campos) */}
          {children}

          {/* Botones de acción */}
          <div className="flex flex-col md:flex-row justify-center md:space-x-6 pt-4 border-t space-y-2 md:space-y-0">            
            <Button 
              type="submit" 
              disabled={isSubmitting || submitButtonDisabled}
              className="w-full md:w-76 h-15 bg-[#313A71] hover:bg-[#10174B] text-white font-bold text-2xl rounded-xl cursor-pointer"
              title={submitTooltip}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </span>
              ) : (
                submitButtonText || (asigned ? asignedButtonText : (isEditing ? "Actualizar" : "Crear"))
              )}
            </Button>
            {onCancel && (
              <Button
                type="button"
                onClick={onCancel}
                className="w-full md:w-76 h-15 border-2 border-red-500 text-red-500 hover:text-white hover:border-none hover:bg-red-500 font-bold text-2xl rounded-xl cursor-pointer"
              >
                {cancelButtonText}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
