import { z } from "zod";

export const sistemaSchema = z.object({
    id_sistema: z.number().int().positive().optional(),
    nombre: z.string().min(1, { message: "El nombre es requerido" }).max(100, { message: "El nombre debe tener menos de 100 caracteres" }),
    descripcion: z.string().min(1, { message: "La descripción es requerida" }).max(500, { message: "La descripción debe tener menos de 500 caracteres" }),
    es_activo: z.boolean().default(false),
    version: z.string().min(1, { message: "La version es requerida" }).max(10, { message: "La version debe tener menos de 10 caracteres" }),
    files: z.array(z.any()).optional(),
})