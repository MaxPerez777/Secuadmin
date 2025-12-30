import { z } from "zod";

export const usuarioSchema = z.object({
    idPersona: z.number({
        message: "La persona es requerida"
    }).positive({ message: "Seleccione una persona válida" }),
    
    username: z.string()
        .min(3, { message: "El nombre de usuario debe tener al menos 3 caracteres" })
        .max(50, { message: "El nombre de usuario no puede exceder los 50 caracteres" })
        .regex(/^[a-zA-Z0-9_]+$/, { message: "El nombre de usuario solo puede contener letras, números y guiones bajos" })
        .trim(),
    
    passwordHash: z.string()
        .min(6, { message: "La contraseña debe tener al menos 6 caracteres" })
        .max(100, { message: "La contraseña no puede exceder los 100 caracteres" })
        .optional()
        .or(z.literal('')),
    
    estaActivo: z.boolean()
        .optional()
        .default(true),
    
    esSuperAdmin: z.boolean()
        .optional()
        .default(false),
    
    avatar: z.string()
        .optional()
        .or(z.literal('')),
});

export type UsuarioSchema = z.infer<typeof usuarioSchema>;
