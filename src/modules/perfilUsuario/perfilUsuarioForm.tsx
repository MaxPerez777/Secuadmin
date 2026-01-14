'use client';

import { useState, useEffect } from 'react';
import { X, Pencil, Phone, Plus } from 'lucide-react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Persona } from '@/types/persona';
import { getPersona, updatePersona } from '@/services/apiPersona';
import { getUsuarios, updateUsuario } from '@/services/apiUsuarios';
import { validatePasswordChange } from '@/schemas/usuarioPerfilSchema';

interface PerfilUsuarioFormProps {
    isOpen: boolean;
    onClose: () => void;
    user: {
        id: number;
        username: string;
        email: string;
        fullName?: string;
        phone?: string;
        address?: string;
        avatar?: string;
        createdAt?: string;
        idPersona?: number; // Agregado para poder obtener datos de persona
    };
}

export default function PerfilUsuarioForm({ isOpen, onClose, user }: PerfilUsuarioFormProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [personaData, setPersonaData] = useState<Persona | null>(null);
    const [formData, setFormData] = useState({
        username: user.username || '',
        email: user.email || '',
        fullName: user.fullName || user.username || '',
        phone: user.phone || '',
        address: user.address || '',
        password: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [showPasswordFields, setShowPasswordFields] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [showSecondaryPhoneInput, setShowSecondaryPhoneInput] = useState(false);
    const [secondaryPhone, setSecondaryPhone] = useState('');

    // Efecto para cargar los datos reales cuando el modal se abre
    useEffect(() => {
        if (isOpen && user.id) {
            cargarDatosReales();
        }
    }, [isOpen, user.id, user.idPersona]);

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'Fecha no disponible';
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const cargarDatosReales = async () => {
        setLoading(true);

        try {
            // Primero obtenemos los datos del usuario actualizados para obtener el idPersona real
            const usuariosResponse = await getUsuarios(1, 1000, user.username);
            const usuarioEncontrado = usuariosResponse.data.find((u: any) => u.idUsuario === user.id);

            if (usuarioEncontrado) {
                // Actualizamos el username si es diferente
                setFormData(prev => ({
                    ...prev,
                    username: usuarioEncontrado.username || prev.username
                }));

                // Ahora usamos el idPersona real del usuario encontrado
                const realIdPersona = usuarioEncontrado.idPersona;

                if (realIdPersona && realIdPersona > 0) {
                    const persona = await getPersona(realIdPersona);
                    setPersonaData(persona);

                    // Actualizamos el formulario con los datos reales de la persona
                    const newFormData = {
                        ...formData,
                        fullName: `${persona.nombre} ${persona.apellidoPaterno} ${persona.apellidoMaterno || ''}`.trim(),
                        phone: persona.telefonoPrincipal || '',
                        address: persona.direccion || '',
                        email: persona.correoElectronico || formData.email
                    };
                    setFormData(newFormData);
                }
            }
        } catch (error) {
            console.error('Error al cargar los datos del perfil:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Limpiar error de contraseña cuando el usuario escribe
        if (name === 'password' || name === 'newPassword' || name === 'confirmPassword') {
            setPasswordError('');
        }
    };

    const handleSave = async () => {
        setLoading(true);

        try {
            // Validar cambios de contraseña usando el schema
            const passwordValidation = validatePasswordChange({
                password: formData.password,
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword
            });

            if (!passwordValidation.isValid) {
                setPasswordError(passwordValidation.error);
                return;
            }

            // Preparar datos para actualizar
            const updates: any = {};

            // Actualizar datos de persona si hay cambios
            if (personaData) {
                const personaUpdates: any = {};

                // Solo actualizar teléfono principal si cambió (usar snake_case como en la API)
                if (formData.phone !== personaData.telefonoPrincipal) {
                    personaUpdates.telefono_principal = formData.phone;
                }

                // Actualizar dirección si cambió
                if (formData.address !== personaData.direccion) {
                    personaUpdates.direccion = formData.address;
                }

                // Actualizar teléfono secundario si se proporcionó
                if (showSecondaryPhoneInput && secondaryPhone.trim()) {
                    personaUpdates.telefono_secundario = secondaryPhone.trim();
                }

                // Si hay cambios en persona, actualizar
                if (Object.keys(personaUpdates).length > 0) {
                    await updatePersona(personaData.idPersona, personaUpdates);
                    updates.persona = personaUpdates;
                }
            }

            // Actualizar contraseña si se proporcionó
            if (formData.password && formData.newPassword) {
                const passwordUpdate = {
                    password_hash: formData.newPassword
                };

                await updateUsuario(user.id, passwordUpdate);
                updates.password = true;
            }

            // Mostrar mensaje de éxito
            console.log('Cambios guardados exitosamente:', updates);

            // Recargar datos para reflejar los cambios
            await cargarDatosReales();

            // Salir del modo edición
            setIsEditing(false);
            setShowPasswordFields(false);
            setShowSecondaryPhoneInput(false);
            setPasswordError('');
            setSecondaryPhone('');

            // Limpiar campos de contraseña
            setFormData(prev => ({
                ...prev,
                password: '',
                newPassword: '',
                confirmPassword: ''
            }));

        } catch (error) {
            console.error('Error al guardar los cambios:', error);
            // Aquí podrías mostrar un toast o mensaje de error
            alert('Error al guardar los cambios: ' + (error instanceof Error ? error.message : 'Error desconocido'));
        } finally {
            setLoading(false);
        }
    };

    const togglePasswordFields = () => {
        setShowPasswordFields(!showPasswordFields);
        if (showPasswordFields) {
            // Limpiar campos de contraseña al ocultar
            setFormData(prev => ({
                ...prev,
                password: '',
                newPassword: '',
                confirmPassword: ''
            }));
            setPasswordError('');
        }
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="max-w-[1300px] max-h-[90vh] overflow-y-auto">
                {/* Encabezado del modal */}
                <DialogHeader className="absolute top-0 left-0 right-0 bg-gray-50 rounded-t-3xl overflow-hidden z-10">
                    {/* Logo corporativo de fondo */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-20">
                        <Image
                            src="/logo7.png"
                            alt="Logo"
                            fill
                            className="object-cover"
                        />
                    </div>

                    {/* Contenido del encabezado */}
                    <div className="relative z-20 flex justify-between items-start p-6">
                        <div>
                            <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
                                Bienvenido, {user.fullName || user.username}
                            </DialogTitle>
                            <DialogDescription className="text-sm text-gray-600">
                                {formatDate(user.createdAt)}
                            </DialogDescription>
                        </div>


                    </div>
                </DialogHeader>

                {/* Espacio para el contenido principal */}
                <div className="pt-22">

                    {/* Sección de perfil */}
                    <div className="p-8 border-b border-gray-200">
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                                <span className="ml-3 text-gray-600">Cargando datos del perfil...</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                {/* Imagen de perfil */}
                                <div className="shrink-0 flex items-center">
                                    {user.avatar ? (
                                        <Image
                                            src={user.avatar.startsWith('http') ? user.avatar : `${process.env.IMAGENES_URL}${user.avatar}`}
                                            alt={`Perfil de ${user.username}`}
                                            width={100}
                                            height={100}
                                            className="w-24 h-24 rounded-full object-cover border-3 border-white shadow-lg hover:shadow-xl"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                                            <span className="text-white text-2xl font-bold">
                                                {user.username?.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Información del usuario */}
                                <div className="flex-1 ml-5 flex items-center">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">
                                            {formData.fullName || user.username}
                                        </h2>
                                        <p className="text-gray-600 mt-1">
                                            {formData.email || user.email}
                                        </p>
                                    </div>
                                </div>

                                {/* Botón Editar al final */}
                                <div className="shrink-0">
                                    <Button
                                        onClick={() => setIsEditing(!isEditing)}
                                        variant="default"
                                        className="bg-orange-500 hover:bg-orange-600 text-white"
                                    >
                                        <Pencil className="w-4 h-4" />
                                        Editar
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Formulario */}
                    <div className="p-4">
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-600"></div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Columna izquierda */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Nombre de Usuario
                                        </label>
                                        <Input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            disabled={true} // Siempre deshabilitado - no editable
                                            placeholder="Nombre de usuario"
                                            className='text-gray-500 bg-gray-100'
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Este campo no se puede editar</p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Teléfono
                                        </label>
                                        <Input
                                            type="text"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Teléfono"
                                            className='text-gray-500'
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Cambiar Contraseña
                                        </label>
                                        <div className="space-y-2">
                                            <Button
                                                type="button"
                                                onClick={togglePasswordFields}
                                                variant="outline"
                                                size="sm"
                                                className="text-blue-600 border-blue-300 hover:bg-blue-50"
                                                disabled={!isEditing}
                                            >
                                                {showPasswordFields ? 'Cancelar cambio de contraseña' : 'Cambiar contraseña'}
                                            </Button>

                                            {showPasswordFields && (
                                                <div className="space-y-3 mt-3">
                                                    <Input
                                                        type="password"
                                                        name="password"
                                                        value={formData.password}
                                                        onChange={handleInputChange}
                                                        placeholder="Contraseña actual"
                                                        className='text-gray-500'
                                                    />
                                                    <Input
                                                        type="password"
                                                        name="newPassword"
                                                        value={formData.newPassword}
                                                        onChange={handleInputChange}
                                                        placeholder="Nueva contraseña"
                                                        className='text-gray-500'
                                                    />
                                                    <Input
                                                        type="password"
                                                        name="confirmPassword"
                                                        value={formData.confirmPassword}
                                                        onChange={handleInputChange}
                                                        placeholder="Confirmar nueva contraseña"
                                                        className='text-gray-500'
                                                    />
                                                    {passwordError && (
                                                        <p className="text-red-500 text-sm">{passwordError}</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Columna derecha */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Correo Electrónico
                                        </label>
                                        <Input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            disabled={true} // Siempre deshabilitado - no editable
                                            placeholder="Correo electrónico"
                                            className='text-gray-500 bg-gray-100'
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Este campo no se puede editar</p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Dirección
                                        </label>
                                        <Input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Dirección"
                                            className='text-gray-500'
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Sección de teléfonos adicionales */}
                        <div className="mt-5 p-0 rounded-xl">
                            <div className="flex items-center gap-3 mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Mis teléfonos
                                </h3>
                            </div>

                            <div className="space-y-2">
                                {personaData ? (
                                    <div className="flex items-center gap-3 p-0 bg-white rounded-lg">
                                        <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                                            <Phone className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{personaData.telefonoPrincipal}</p>
                                            {personaData.telefonoSecundario && (
                                                <p className="text-sm text-gray-500">Secundario: {personaData.telefonoSecundario}</p>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-gray-500 text-sm">No hay teléfonos registrados</div>
                                )}

                                {/* Botón de añadir segundo teléfono - solo se muestra si no hay teléfono secundario */}
                                {personaData && !personaData.telefonoSecundario && (
                                    <div className="mt-4">
                                        {!showSecondaryPhoneInput ? (
                                            <Button
                                                onClick={() => setShowSecondaryPhoneInput(true)}
                                                className="w-auto bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                disabled={!isEditing}
                                            >
                                                <Plus className="w-4 h-4" />
                                                Añadir segundo teléfono
                                            </Button>
                                        ) : (
                                            <div className="space-y-3">
                                                <Input
                                                    type="text"
                                                    value={secondaryPhone}
                                                    onChange={(e) => setSecondaryPhone(e.target.value)}
                                                    placeholder="Ingrese el teléfono secundario"
                                                    className="text-gray-500"
                                                />
                                                <div className="flex gap-2">
                                                    <Button
                                                        onClick={() => {
                                                            setShowSecondaryPhoneInput(false);
                                                            setSecondaryPhone('');
                                                        }}
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        Cancelar
                                                    </Button>
                                                    <Button
                                                        onClick={handleSave}
                                                        className="bg-blue-900 hover:bg-blue-800 text-white"
                                                        size="sm"
                                                    >
                                                        Guardar teléfono
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Botones de acción */}
                    <DialogFooter className="p-3 border-t border-gray-200 flex justify-end gap-4">
                        <Button
                            onClick={onClose}
                            variant="destructive"
                            className="bg-red-500 hover:bg-red-600 text-white pointer-cursor px-8"
                        >
                            Cerrar
                        </Button>

                        {isEditing && (
                            <Button
                                onClick={handleSave}
                                className="bg-blue-900 hover:bg-blue-800 text-white px-8"
                            >
                                Guardar
                            </Button>
                        )}
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
