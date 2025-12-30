import { useForm } from "react-hook-form"
import { z } from "zod"
import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Persona } from "@/types/persona"
import { createUsuario, uploadImage } from "@/services/apiUsuarios"
import { useAlert } from "@/contexts/AlertContext"

import EntityForm from "@/components/form/EntityForm"
import FormFieldWrapper from "@/components/form/FormFieldWrapper"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { DialogContent } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
    FileUpload,
    FileUploadDropzone,
    FileUploadItem,
    FileUploadItemDelete,
    FileUploadItemMetadata,
    FileUploadItemPreview,
    FileUploadList,
    FileUploadTrigger,
} from "@/components/ui/file-upload"
import { CloudUpload, X } from "lucide-react"
import { usuarioSchema, UsuarioSchema } from "@/schemas/usuarioSchema"

interface UsuariosFormProps {
    persona: Persona; // Obligatorio para asignar usuario
    onSuccess?: () => void;
    closeModal?: () => void;
}

export default function UsuariosForm({ persona, onSuccess, closeModal }: UsuariosFormProps) {
    const { showAlert } = useAlert();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [imagenPrevia, setImagenPrevia] = useState<string | null>(null);
    const isEditing = !!persona;

    // Función para autogenerar username
    const generarUsername = (persona: Persona): string => {
        const inicialNombre = persona.nombre.charAt(0).toUpperCase();
        const apellidoPaterno = persona.apellidoPaterno;
        // Eliminar espacios y caracteres especiales, mantener solo letras y números
        const username = (inicialNombre + apellidoPaterno).replace(/[^a-zA-Z0-9]/g, '');
        return username;
    };

    // Función para autogenerar contraseña (DNI)
    const generarPassword = (persona: Persona): string => {
        return persona.numeroDocumento || '';
    };

    // Inicialización del formulario
    const form = useForm<UsuarioSchema>({
        resolver: zodResolver(usuarioSchema) as any,
        defaultValues: {
            idPersona: persona?.idPersona || 0,
            username: persona ? generarUsername(persona) : "",
            passwordHash: persona ? generarPassword(persona) : "",
            estaActivo: true,
            esSuperAdmin: false,
            avatar: "",
        }
    });

    // Efecto para cargar datos iniciales en modo edición
    useEffect(() => {
        if (persona) {
            form.reset({
                idPersona: persona.idPersona,
                username: generarUsername(persona),
                passwordHash: generarPassword(persona),
                estaActivo: true,
                esSuperAdmin: false,
                avatar: "",
            });
        }
    }, [persona, form]);

    // Función para manejar el cambio de archivo
    const handleFileChange = (files: File[]) => {
        if (files.length > 0) {
            const selectedFile = files[0];
            setFile(selectedFile);
            setImagenPrevia(URL.createObjectURL(selectedFile));
            form.setValue('avatar', selectedFile.name);
        }
    };

    // Manejo del envío del formulario
    const onSubmit = async (data: UsuarioSchema) => {
        try {
            setLoading(true);

            // Subir imagen si hay un archivo seleccionado
            let avatarUrl = null;
            if (file) {
                try {
                    const uploadedImage = await uploadImage(file);
                    avatarUrl = uploadedImage.ruta;
                    console.log('Avatar subido exitosamente:', avatarUrl);
                } catch (uploadError) {
                    console.error('Error al subir el avatar:', uploadError);
                    showAlert('error', 'Error', 'No se pudo subir el avatar. El usuario se creará sin avatar.');
                }
            }

            // Transformar datos para el backend (snake_case)
            const usuarioData = {
                id_persona: data.idPersona,
                username: data.username,
                password_hash: data.passwordHash,
                esta_activo: data.estaActivo,
                es_super_admin: data.esSuperAdmin,
                avatar: avatarUrl,
            };

            // Crear usuario usando la API
            await createUsuario(usuarioData);

            showAlert('success', 'Éxito', 'Usuario asignado correctamente');
            onSuccess?.();
            closeModal?.();

        } catch (error) {
            console.error('Error al asignar usuario:', error);
            showAlert('error', 'Error', `Error al asignar usuario: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DialogContent className="w-full md:min-w-[500px] max-h-[90vh] overflow-y-auto">
            <EntityForm<UsuarioSchema>
                title={`Asignando Usuario para: ${persona?.nombre} ${persona?.apellidoPaterno}`}
                form={form}
                onSubmit={onSubmit}
                isEditing={false}
                isSubmitting={loading}
                onCancel={closeModal}
                asigned={true}
                asignedButtonText="Asignar Usuario"
            >
                <div className="space-y-6 p-6">
                    {/* Información de la Persona (solo lectura) */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Información de la Persona</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormFieldWrapper name="idPersona" control={form.control} label="Persona">
                                <Input
                                    type="text"
                                    value={`${persona?.nombre} ${persona?.apellidoPaterno} ${persona?.apellidoMaterno || ''}`.trim()}
                                    disabled
                                    className="w-full h-10 rounded-md border bg-gray-100 px-3 text-sm"
                                />
                            </FormFieldWrapper>
                        </div>
                    </div>

                    {/* Información del Usuario */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Información del Usuario</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormFieldWrapper name="username" control={form.control} label="Nombre de Usuario">
                                <Input
                                    type="text"
                                    placeholder="nombre_usuario"
                                    value={persona ? generarUsername(persona) : ""}
                                    disabled
                                    className="w-full h-10 rounded-md border bg-gray-100 px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="passwordHash" control={form.control} label="Contraseña">
                                <Input
                                    type="password"
                                    placeholder="DNI de la persona"
                                    value={persona ? generarPassword(persona) : ""}
                                    disabled
                                    className="w-full h-10 rounded-md border bg-gray-100 px-3 text-sm"
                                />
                            </FormFieldWrapper>
                        </div>
                    </div>

                    {/* Configuración del Usuario */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Configuración del Usuario</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormFieldWrapper name="estaActivo" control={form.control} label="">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="estaActivo"
                                        checked={form.watch("estaActivo")}
                                        onCheckedChange={(checked) => form.setValue("estaActivo", checked as boolean)}
                                    />
                                    <label htmlFor="estaActivo" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                                        Usuario Activo
                                    </label>
                                </div>
                            </FormFieldWrapper>

                            <FormFieldWrapper name="esSuperAdmin" control={form.control} label="">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="esSuperAdmin"
                                        checked={form.watch("esSuperAdmin")}
                                        onCheckedChange={(checked) => form.setValue("esSuperAdmin", checked as boolean)}
                                    />
                                    <label htmlFor="esSuperAdmin" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                                        Super Admin
                                    </label>
                                </div>
                            </FormFieldWrapper>
                        </div>
                    </div>

                    {/* Avatar (Opcional) */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">
                            Avatar (Opcional)
                        </h3>

                        <FormFieldWrapper name="avatar" control={form.control} label="">
                            <FileUpload
                                value={file ? [file] : []}
                                onValueChange={handleFileChange}
                            >
                                <div className="flex flex-col items-center gap-3">
                                    {/* Avatar */}
                                    <div className="relative group">
                                        <Avatar className="h-28 w-28 border">
                                            <AvatarImage src={imagenPrevia ?? undefined} alt="Avatar preview" />
                                            <AvatarFallback className="text-xl">
                                                {persona?.nombre?.charAt(0)}
                                                {persona?.apellidoPaterno?.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>

                                        {/* Overlay */}
                                        <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                            <CloudUpload className="h-6 w-6" color="white" />
                                        </div>

                                        {/* Input */}
                                        <FileUploadDropzone className="absolute inset-0 opacity-0 cursor-pointer" />
                                    </div>

                                    {/* Info */}
                                    <p className="text-xs text-muted-foreground text-center">
                                        JPG, PNG o GIF · Máx. 2MB
                                    </p>

                                    {/* Remove */}
                                    {imagenPrevia && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="border-md text-destructive cursor-pointer bg-gray-200 hover:bg-gray-300"
                                            onClick={() => {
                                                setFile(null);
                                                setImagenPrevia(null);
                                                form.setValue("avatar", "");
                                            }}
                                        >
                                            Quitar avatar
                                        </Button>
                                    )}
                                </div>
                            </FileUpload>
                        </FormFieldWrapper>
                    </div>

                </div>
            </EntityForm>
        </DialogContent>
    );
}