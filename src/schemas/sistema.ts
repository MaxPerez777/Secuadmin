import { z } from "zod";

export const sistemaSchema = z.object({
    nombre: z.string().min(1, "El nombre es obligatorio"),
    descripcion: z.string().optional(),
    version: z.string().min(1, "La versión es obligatoria"),
    esActivo: z.boolean().optional(),

    // opcionales del formulario
    files: z.any().optional(),
    idEmpresa: z.number().optional(),
    fechaInicio: z.string().optional(),
    fechaFin: z.string().optional(),
});
