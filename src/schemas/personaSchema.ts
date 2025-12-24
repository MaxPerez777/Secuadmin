import { z } from "zod"

// Helper for numeric fields that might come from strings or be empty
const numberSchema = (errorMsg: string) => z.coerce.number()

export const personaSchema = z.object({
    // Optional ID for updates
    idPersona: numberSchema("ID de persona requerido").optional(),
    
    // Required text fields with length validation
    nombre: z.string()
        .min(1, { message: "El nombre no puede estar vacío" })
        .max(50, { message: "El nombre no puede exceder los 50 caracteres" })
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, { message: "El nombre no puede contener números" })
        .trim(),
    
    apellidoPaterno: z.string()
        .min(1, { message: "El apellido paterno no puede estar vacío" })
        .max(50, { message: "El apellido paterno no puede exceder los 50 caracteres" })
        .trim(),
    
    apellidoMaterno: z.string()
        .min(1, { message: "El apellido materno no puede estar vacío" })
        .max(50, { message: "El apellido materno no puede exceder los 50 caracteres" })
        .trim(),
    
    // Required numeric fields with validation
    idTipoGenero: z.coerce.number({
        message: "Seleccione un género válido"
    })
        .int({ message: "El género debe ser un número entero" })
        .positive({ message: "Seleccione un género válido" }),
        
    id_tipo_documento: z.coerce.number({
        message: "Seleccione un tipo de documento válido"
    })
        .int({ message: "El tipo de documento debe ser un número entero" })
        .positive({ message: "Seleccione un tipo de documento válido" }),
    
    // Document number validation
    numeroDocumento: z.string()
        .min(8, { message: "El número de documento no puede estar vacío o tener menos de 8 caracteres" })
        .max(8, { message: "El número de documento no puede exceder los 8 caracteres" })
        .trim(),
    
    // Contact information
    telefonoPrincipal: z.string()
        .min(9, { message: "El teléfono principal no puede estar vacío o tener menos de 9 caracteres" })
        .max(9, { message: "El teléfono principal no puede exceder los 9 caracteres" })
        .regex(/^[0-9+\-\s()]*$/, {
            message: "El teléfono solo puede contener números, espacios, guiones, paréntesis y el signo +"
        })
        .trim(),
    
    telefonoSecundario: z.string()
    .min(9, {message: "El telefono secundario no puede estar vacio o tener menos de 9 caracteres"})
        .max(9, { message: "El teléfono secundario no puede exceder los 9 caracteres" })
        .regex(/^[0-9]*$/, {
            message: "El teléfono solo puede contener números"
        })
        .optional()
        .or(z.literal('')),
    
    direccion: z.string()
        .min(1, { message: "La dirección no puede estar vacía" })
        .max(255, { message: "La dirección no puede exceder los 255 caracteres" })
        .trim(),
    
    // Date validation for birth date
    fechaNacimiento: z.string()
        .refine(
            (date) => {
                // Check if it's in YYYY-MM-DD format
                if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
                
                // Parse date and check if it's valid
                const d = new Date(date);
                // Check if date is valid and not in future
                return !isNaN(d.getTime()) && d <= new Date();
            },
            {
                message: "Ingrese una fecha de nacimiento válida (formato: AAAA-MM-DD)"
            }
        ),
    
    // Email validation
    correoElectronico: z.string()
        .email({ message: "Ingrese un correo electrónico válido" })
        .max(100, { message: "El correo electrónico no puede exceder los 100 caracteres" })
        .trim()
        .toLowerCase()
})