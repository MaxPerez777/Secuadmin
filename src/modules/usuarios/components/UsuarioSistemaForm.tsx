'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAlert } from '@/contexts/AlertContext';
import { createUsuarioSistema } from '@/services/apiUsuarioSistema';
import { getSistemas } from '@/services/apiSistema';
import { Sistema } from '@/types/sistemas';

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Select } from "@/components/ui/select"

// Esquema de validación
const usuarioSistemaSchema = z.object({
    idUsuario: z.number().min(1, 'El ID de usuario es requerido'),
    idSistema: z.number().min(1, 'Debe seleccionar un sistema'),
    creadoPor: z.number().min(1, 'El ID de quien crea es requerido'),
});

type UsuarioSistemaSchema = z.infer<typeof usuarioSistemaSchema>;

interface UsuarioSistemaFormProps {
    idUsuario: number;
    usuario?: any; // Usuario con nombre
    onSistemaAsignado?: () => void;
    onCancel?: () => void;
}

export default function UsuarioSistemaForm({ idUsuario, usuario, onSistemaAsignado, onCancel }: UsuarioSistemaFormProps) {
    const { showAlert } = useAlert();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sistemas, setSistemas] = useState<Sistema[]>([]);
    const [loadingSistemas, setLoadingSistemas] = useState(true);

    const form = useForm<UsuarioSistemaSchema>({
        resolver: zodResolver(usuarioSistemaSchema),
        defaultValues: {
            idUsuario: idUsuario,
            idSistema: 0,
            creadoPor: 1, // TODO: Obtener del usuario logueado
        }
    });

    // Cargar sistemas disponibles
    useEffect(() => {
        const fetchSistemas = async () => {
            try {
                const response = await getSistemas();
                setSistemas(response.data || []);
            } catch (error) {
                console.error('Error cargando sistemas:', error);
            } finally {
                setLoadingSistemas(false);
            }
        };
        fetchSistemas();
    }, []);

    const onSubmit = async (data: UsuarioSistemaSchema) => {
        setIsSubmitting(true);
        try {
            // Transformar de camelCase a snake_case para el backend
            const backendData = {
                id_usuario: data.idUsuario,
                id_sistema: data.idSistema,
                creado_por: data.creadoPor,
            };
            
            await createUsuarioSistema(backendData as any);
            
            showAlert('success', 'Éxito', 'Sistema asignado correctamente');
            form.reset();
            onSistemaAsignado?.();
        } catch (error: any) {
            console.error('Error asignando sistema:', error);
            showAlert('error', 'Error', error.message || 'Error al asignar sistema');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={(open: boolean) => !open && onCancel?.()}>
            <DialogContent className="w-full md:min-w-[700px] max-h-[90vh] overflow-y-auto">
                <div className="space-y-7 p-2">
                    <h2 className="text-2xl font-bold mb-6 text-black">Asignar Sistema a Usuario</h2>
                    
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Información del Usuario (solo lectura) */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Información del Usuario</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                    <Input
                                        type="text"
                                        value={usuario?.username || ''}
                                        disabled
                                        className="w-full h-10 rounded-md border bg-gray-100 px-3 text-sm text-gray-700"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Selección de Sistema */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Seleccionar Sistema</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sistema</label>
                                <Select
                                    options={sistemas.filter(s => s.esActivo).map(s => ({
                                        value: s.idSistema.toString(),
                                        label: s.nombre
                                    }))}
                                    placeholder="Seleccione un sistema..."
                                    onChange={(e) => form.setValue('idSistema', Number(e.target.value))}
                                    value={form.watch('idSistema')?.toString() || ''}
                                />
                                {form.formState.errors.idSistema && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {form.formState.errors.idSistema.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <input
                            type="hidden"
                            {...form.register('creadoPor', { valueAsNumber: true })}
                        />

                        {/* Botones de acción */}
                        <div className="flex flex-col md:flex-row justify-center md:space-x-6 pt-4 border-t space-y-2 md:space-y-0">
                            <Button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="w-full md:w-76 h-15 bg-[#313A71] hover:bg-[#10174B] text-white font-bold text-2xl rounded-xl cursor-pointer"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center">
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    </span>
                                ) : (
                                    'Asignar Sistema'
                                )}
                            </Button>
                            
                            <Button 
                                type="button"
                                onClick={onCancel}
                                className="w-full md:w-76 h-15 bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold text-2xl rounded-xl cursor-pointer"
                            >
                                Cancelar
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}