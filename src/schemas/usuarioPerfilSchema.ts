import { z } from "zod";

// Schema para validación de cambio de contraseña
export const passwordChangeSchema = z.object({
    password: z.string().min(1, { message: "Debes ingresar tu contraseña actual para cambiarla" }),
    newPassword: z.string().min(6, { message: "La nueva contraseña debe tener al menos 6 caracteres" }),
    confirmPassword: z.string().min(1, { message: "Debes confirmar la nueva contraseña" })
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las nuevas contraseñas no coinciden",
    path: ["confirmPassword"]
});

// Schema para validación de datos del perfil (campos editables)
export const usuarioPerfilEditSchema = z.object({
    phone: z.string().optional(),
    address: z.string().optional(),
    password: z.string().optional(),
    newPassword: z.string().optional(),
    confirmPassword: z.string().optional()
}).refine((data) => {
    // Si hay cambios de contraseña, validar que todos los campos estén presentes
    if (data.newPassword || data.confirmPassword) {
        return !!data.password && !!data.newPassword && !!data.confirmPassword;
    }
    return true;
}, {
    message: "Para cambiar la contraseña, completa todos los campos",
    path: ["password"]
}).refine((data) => {
    // Validar que las nuevas contraseñas coincidan
    if (data.newPassword && data.confirmPassword) {
        return data.newPassword === data.confirmPassword;
    }
    return true;
}, {
    message: "Las nuevas contraseñas no coinciden",
    path: ["confirmPassword"]
}).refine((data) => {
    // Validar longitud mínima de la nueva contraseña
    if (data.newPassword) {
        return data.newPassword.length >= 6;
    }
    return true;
}, {
    message: "La nueva contraseña debe tener al menos 6 caracteres",
    path: ["newPassword"]
});

// Schema principal del perfil (solo lectura)
export const usuarioPerfilSchema = z.object({
    id_usuario: z.number().int().positive().optional(),
    correoElectronico: z.string().email({ message: "Correo electrónico no válido" }),
    username: z.string().min(1, { message: "El nombre de usuario es requerido" }),
    fullName: z.string().optional(),
    telefonoPrincipal: z.string().optional(),
    direccion: z.string().optional(),
    idPersona: z.number().int().positive().optional(),
    idEmpresa: z.number().int().positive().optional(),
});

// Función de validación para cambio de contraseña
export const validatePasswordChange = (formData: {
    password: string;
    newPassword: string;
    confirmPassword: string;
}) => {
    // Si no hay cambios de contraseña, permitir guardar
    if (!formData.newPassword && !formData.confirmPassword) {
        return { isValid: true, error: '' };
    }
    
    // Validar que la contraseña actual fue ingresada
    if (!formData.password) {
        return { isValid: false, error: 'Debes ingresar tu contraseña actual para cambiarla' };
    }
    
    // Validar que las nuevas contraseñas coincidan
    if (formData.newPassword !== formData.confirmPassword) {
        return { isValid: false, error: 'Las nuevas contraseñas no coinciden' };
    }
    
    // Validar longitud mínima de la nueva contraseña
    if (formData.newPassword.length < 6) {
        return { isValid: false, error: 'La nueva contraseña debe tener al menos 6 caracteres' };
    }
    
    return { isValid: true, error: '' };
};

export type UsuarioPerfilFormValues = z.infer<typeof usuarioPerfilSchema>;
export type PasswordChangeFormValues = z.infer<typeof passwordChangeSchema>;
export type UsuarioPerfilEditFormValues = z.infer<typeof usuarioPerfilEditSchema>;
