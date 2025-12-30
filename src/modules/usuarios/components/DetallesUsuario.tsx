import { Persona } from "@/types/persona";
import { Usuario } from "@/types/usuarios";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { RotateCcwKeyIcon, CloudUpload } from "lucide-react";
import { useState, useEffect, use } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usuarioSchema, UsuarioSchema } from "@/schemas/usuarioSchema";
import { updateUsuario, uploadImage } from "@/services/apiUsuarios";
import { useAlert } from "@/contexts/AlertContext";
interface DetallesUsuarioProps {
    persona?: Persona | null;
    usuario?: Usuario | null;
}

export default function DetallesUsuario({ persona, usuario }: DetallesUsuarioProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [imagenPrevia, setImagenPrevia] = useState<string | null>(null);
    const [currentPassword, setCurrentPassword] = useState<string>("");
    const { showAlert } = useAlert();

    
    // Mapeo de IDs de género a nombres
    const getNombreGenero = (idGenero: number): string => {
        const generos: Record<number, string> = {
            1: 'Masculino',
            2: 'Femenino',
        };
        return generos[idGenero] || 'No especificado';
    };

    // Función para generar username (misma lógica que en UsuariosForm)
    const generarUsername = (persona: Persona): string => {
        if (!persona) return "";
        const inicialNombre = persona.nombre.charAt(0).toUpperCase();
        const apellidoPaterno = persona.apellidoPaterno;
        const username = (inicialNombre + apellidoPaterno).replace(/[^a-zA-Z0-9]/g, '');
        return username;
    };

    // Función para generar contraseña (DNI)
    const generarPassword = (persona: Persona): string => {
        return persona?.numeroDocumento || '';
    };

    // Formulario para edición
    const form = useForm<UsuarioSchema>({
        resolver: zodResolver(usuarioSchema) as any,
        defaultValues: {
            idPersona: persona?.idPersona || 0,
            username: usuario?.username || (persona ? generarUsername(persona) : ""),
            passwordHash: usuario?.passwordHash || (persona ? generarPassword(persona) : ""),
            estaActivo: usuario?.estaActivo ?? true,
            esSuperAdmin: usuario?.esSuperAdmin ?? false,
            avatar: usuario?.avatar || "",
        }
    });

    // Efecto para actualizar el formulario cuando cambian los datos
    useEffect(() => {
        if (usuario) {
            form.reset({
                idPersona: persona?.idPersona || 0,
                username: usuario.username,
                passwordHash: "", // No mostrar la contraseña actual por seguridad
                estaActivo: usuario.estaActivo,
                esSuperAdmin: usuario.esSuperAdmin,
                avatar: usuario.avatar || "",
            });
            // Actualizar el estado de la contraseña actual (para referencia interna)
            setCurrentPassword(usuario.passwordHash || (persona ? generarPassword(persona) : ""));
        }
    }, [usuario, persona, form]);

    // Función para manejar el cambio de archivo
    const handleFileChange = (files: File[]) => {
        if (files.length > 0) {
            const selectedFile = files[0];
            
            // Validar que sea un archivo de imagen permitido
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            const maxSize = 2 * 1024 * 1024; // 2MB
            
            if (!allowedTypes.includes(selectedFile.type)) {
                showAlert('error', 'Archivo no válido', 'Formato de archivo no permitido. Solo se permiten imágenes (jpeg, png, gif, webp)');
                return;
            }
            
            if (selectedFile.size > maxSize) {
                showAlert('error', 'Archivo demasiado grande', 'El archivo es demasiado grande. El tamaño máximo es 2MB');
                return;
            }
            
            setFile(selectedFile);
            setImagenPrevia(URL.createObjectURL(selectedFile));
            form.setValue('avatar', selectedFile.name);
        }
    };

    // Función para resetear contraseña al DNI
    const resetPassword = async () => {
        if (!persona || !usuario) {
            return;
        }
        
        // Confirmación antes de resetear
        const confirmReset = window.confirm(
            `¿Estás seguro de que deseas resetear la contraseña?\n\nEsta acción establecerá la contraseña automáticamente al número de DNI.`
        );
        
        if (!confirmReset) {
            return;
        }
        
        const dniPassword = generarPassword(persona);
        
        try {
            if (isEditing) {
                // En modo edición, actualizar el formulario
                form.setValue('passwordHash', dniPassword);
            } else {
                // En vista normal, actualizar en el backend
                await updateUsuario(usuario.idUsuario, {
                    password_hash: dniPassword
                });
                
                // Actualizar el estado local
                setCurrentPassword(dniPassword);
                
                // Mostrar notificación de éxito
                showAlert('success', 'Contraseña reseteada', 'La contraseña ha sido reseteada exitosamente al DNI del usuario');
            }
        } catch (error) {
            console.error('Error al resetear contraseña:', error);
            showAlert('error', 'Error al resetear', 'No se pudo resetear la contraseña. Por favor, inténtalo de nuevo.');
        }
    };

    // Función para cancelar edición
    const cancelEdit = () => {
        setIsEditing(false);
        setFile(null);
        setImagenPrevia(null);
        // Resetear formulario a valores originales
        if (usuario) {
            form.reset({
                idPersona: persona?.idPersona || 0,
                username: usuario.username,
                passwordHash: usuario.passwordHash,
                estaActivo: usuario.estaActivo,
                esSuperAdmin: usuario.esSuperAdmin,
                avatar: usuario.avatar || "",
            });
        }
    };

    // Función para guardar cambios
    const saveChanges = async (data: UsuarioSchema) => {
        if (!usuario) {
            console.error('No hay usuario para actualizar');
            return;
        }

        try {
            // Subir imagen si hay un archivo seleccionado
            let avatarUrl = usuario.avatar; // Mantener el avatar actual por defecto
            if (file) {
                try {
                    const uploadedImage = await uploadImage(file);
                    avatarUrl = uploadedImage.ruta;
                    console.log('Avatar actualizado exitosamente:', avatarUrl);
                } catch (uploadError) {
                    console.error('Error al subir el avatar:', uploadError);
                    // Continuar con el avatar existente si falla la subida
                }
            }

            // Transformar datos para el backend (snake_case)
            const usuarioData: any = {
                username: data.username,
                esta_activo: data.estaActivo,
                es_super_admin: data.esSuperAdmin,
                avatar: avatarUrl,
            };

            // Solo incluir contraseña si se ha modificado y no está vacía
            // NOTA: Como no hay campo de contraseña en el formulario, passwordHash siempre estará vacío
            // Por lo tanto, nunca se modificará la contraseña al editar solo el avatar
            if (data.passwordHash && data.passwordHash.trim() !== "") {
                // Verificar que la contraseña sea diferente a la actual (comparando hashes)
                if (data.passwordHash !== usuario?.passwordHash) {
                    usuarioData.password_hash = data.passwordHash;
                }
            }

            // Actualizar usuario usando la API
            await updateUsuario(usuario.idUsuario, usuarioData);

            setIsEditing(false);
            setFile(null);
            setImagenPrevia(null);
            
            // Mostrar mensaje de éxito
            showAlert('success', 'Cambios guardados', 'Los cambios del usuario han sido guardados exitosamente');
            
            // Recargar la página para mostrar los cambios
            window.location.reload();

        } catch (error) {
            console.error('❌ Error al guardar cambios:', error);
            showAlert('error', 'Error al guardar', 'No se pudieron guardar los cambios. Por favor, inténtalo de nuevo.');
        }
    };

    const username = usuario?.username || (persona ? generarUsername(persona) : "");
    const password = currentPassword || (persona ? generarPassword(persona) : "") || usuario?.passwordHash || "";

    if (!persona) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="font-semibold text-[#313A71] mb-4 text-lg">Detalles de Usuario</h3>
                <div className="text-gray-500 text-center py-8">
                    <p>Selecciona una persona para ver los detalles del usuario</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200/60 shadow-lg p-8">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-1 h-8 bg-linear-to-b from-[#313A71] to-[#5561ad] rounded-full"></div>
                    <h3 className="font-bold text-[#1a1f36] text-xl">Detalles de Usuario</h3>
                </div>
            </div>

            {isEditing ? (
                // Formulario de edición
                <form onSubmit={form.handleSubmit(saveChanges)} className="space-y-6">
                    {/* Configuración del Usuario */}
                    <div className="bg-linear-to-br from-slate-50 to-gray-50 rounded-xl border border-gray-100/60 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-2 h-2 bg-[#5561ad] rounded-full shadow-sm shadow-[#5561ad]/30"></div>
                            <h4 className="font-semibold text-gray-800 text-lg">Configuración del Usuario</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-lg p-4 border border-gray-200/40 hover:border-[#5561ad]/30 hover:shadow-sm transition-all duration-200">
                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="estaActivo"
                                        checked={form.watch("estaActivo")}
                                        onCheckedChange={(checked) => form.setValue("estaActivo", checked as boolean)}
                                        className="w-4 h-4 text-gray-600 hover:text-[#5561ad] cursor-pointer"
                                    />
                                    <label htmlFor="estaActivo" className="text-sm font-medium text-gray-700 cursor-pointer">
                                        Usuario Activo
                                    </label>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg p-4 border border-gray-200/40 hover:border-[#5561ad]/30 hover:shadow-sm transition-all duration-200">
                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="esSuperAdmin"
                                        checked={form.watch("esSuperAdmin")}
                                        onCheckedChange={(checked) => form.setValue("esSuperAdmin", checked as boolean)}
                                        className="w-4 h-4 text-gray-600 hover:text-[#5561ad] cursor-pointer"
                                    />
                                    <label htmlFor="esSuperAdmin" className="text-sm font-medium text-gray-700 cursor-pointer">
                                        Super Admin
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Avatar */}
                    <div className="bg-linear-to-br from-slate-50 to-gray-50 rounded-xl border border-gray-100/60 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-2 h-2 bg-[#5561ad] rounded-full shadow-sm shadow-[#5561ad]/30"></div>
                            <h4 className="font-semibold text-gray-800 text-lg">Avatar</h4>
                        </div>
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative">
                                <Avatar className="h-24 w-24 border-2 border-gray-200 shadow-md overflow-hidden">
                                    <AvatarImage 
                                        src={imagenPrevia ?? usuario?.avatar ?? undefined} 
                                        alt="Avatar preview" 
                                        className="object-cover w-full h-full"
                                    />
                                    <AvatarFallback className="text-lg font-semibold bg-gray-100 text-gray-700">
                                        {persona?.nombre?.charAt(0)}
                                        {persona?.apellidoPaterno?.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 bg-[#5561ad] text-white p-2 rounded-full cursor-pointer hover:bg-[#313A71] transition-colors shadow-md">
                                    <CloudUpload className="h-4 w-4" color="white"/>
                                </label>
                                <input
                                    id="avatar-upload"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const files = e.target.files;
                                        if (files && files.length > 0) {
                                            handleFileChange(Array.from(files));
                                        }
                                    }}
                                />
                            </div>
                            <div className="text-center">
                                <p className="text-sm text-gray-600 mb-2">
                                    {imagenPrevia ? 'Nueva imagen seleccionada' : (usuario?.avatar ? 'Avatar actual' : 'Sin avatar')}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {imagenPrevia ? 'Haz clic en "Guardar Cambios" para actualizar' : 'Haz clic para subir una nueva imagen'}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    JPG, PNG o GIF · Máx. 2MB
                                </p>
                            </div>
                            {imagenPrevia && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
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
                    </div>

                    {/* Botones de acción */}
                    <div className="bg-linear-to-br from-slate-50 to-gray-50 rounded-xl border border-gray-100/60 p-6">
                        <div className="flex gap-3">
                            <Button 
                                type="submit" 
                                className="flex-1 bg-[#4f5891] hover:bg-[#313A71] text-white shadow-sm transition-all duration-200 hover:shadow-md font-medium cursor-pointer" 
                            >
                                Guardar Cambios
                            </Button>
                            <Button 
                                type="button" 
                                variant="outline" 
                                onClick={cancelEdit} 
                                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 shadow-sm transition-all duration-200 hover:shadow-md font-medium cursor-pointer"
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                </form>
            ) : (
                // Vista normal
                <div className="space-y-4">
                    {/* Información de la persona */}
                    <div className="bg-linear-to-br from-slate-50 to-gray-50 rounded-xl border border-gray-100/60 p-6 mb-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-2 h-2 bg-[#5561ad] rounded-full shadow-sm shadow-[#5561ad]/30"></div>
                            <h4 className="font-semibold text-gray-800 text-lg">Información Personal</h4>
                        </div>
                        <div className="space-y-4">
                            <div className="pb-4 border-b border-gray-200/60">
                                <p className="text-gray-900 font-semibold text-xl">
                                    {persona.nombre} {persona.apellidoPaterno} {persona.apellidoMaterno || ''}
                                </p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="group bg-white rounded-lg p-4 border border-gray-200/40 hover:border-[#5561ad]/30 hover:shadow-sm transition-all duration-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-[#5561ad]/10 rounded-lg flex items-center justify-center">
                                            <span className="text-[#5561ad] font-bold text-xs">DNI</span>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Documento</p>
                                            <p className="text-gray-900 font-medium">{persona.numeroDocumento}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="group bg-white rounded-lg p-4 border border-gray-200/40 hover:border-[#5561ad]/30 hover:shadow-sm transition-all duration-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-[#5561ad]/10 rounded-lg flex items-center justify-center">
                                            <span className="text-[#5561ad] font-bold text-xs">G</span>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Género</p>
                                            <p className="text-gray-900 font-medium">{persona?.idTipoGenero ? getNombreGenero(persona.idTipoGenero) : 'No especificado'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="group bg-white rounded-lg p-4 border border-gray-200/40 hover:border-[#5561ad]/30 hover:shadow-sm transition-all duration-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-[#5561ad]/10 rounded-lg flex items-center justify-center">
                                            <span className="text-[#5561ad] font-bold text-xs">@</span>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Correo Electrónico</p>
                                            <p className="text-gray-900 font-medium">{persona.correoElectronico || 'No registrado'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="group bg-white rounded-lg p-4 border border-gray-200/40 hover:border-[#5561ad]/30 hover:shadow-sm transition-all duration-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-[#5561ad]/10 rounded-lg flex items-center justify-center">
                                            <span className="text-[#5561ad] font-bold text-xs">T</span>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Teléfono</p>
                                            <p className="text-gray-900 font-medium">{persona.telefonoPrincipal}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Credenciales de acceso */}
                    <div className="space-y-3">
                        <h4 className="font-medium text-gray-700">Credenciales de Acceso</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {/* Username */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                <div>
                                    <p className="text-sm text-gray-700">Nombre de Usuario</p>
                                    <p className="font-mono text-gray-500 font-medium">{username}</p>
                                </div>
                            </div>

                            {/* Password */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                <div className="flex-1">
                                    <p className="text-sm text-gray-700">Contraseña</p>
                                    <p className="font-mono font-medium text-gray-500 mt-1">
                                        {showPassword ? password : "******"}
                                    </p>
                                </div>
                                <div className="flex items-center">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={resetPassword}
                                        className="flex items-center gap-2 border-[#5561ad] text-[#5561ad] hover:bg-[#5561ad] hover:text-navy shadow-sm transition-all duration-200 hover:shadow-md cursor-pointer"
                                    >
                                        <RotateCcwKeyIcon className="h-4 w-4" />
                                        Resetar Contraseña
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Botones de acción */}
                    <div className="bg-linear-to-br from-slate-50 to-gray-50 rounded-xl border border-gray-100/60 p-6">
                        <div className="flex gap-3">
                            <Button 
                                className="flex-1 text-white bg-blue-dark hover:bg-navy cursor-pointer" 
                                onClick={() => setIsEditing(true)}
                            >
                                Editar Usuario
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
