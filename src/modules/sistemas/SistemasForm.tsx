import { useForm } from "react-hook-form"
import { number, z } from "zod"
import { useState, useEffect, ReactElement } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { sistemaSchema } from "@/schemas/sistema"
import { createSistema, updateSistema, uploadImage, updateImage, deleteImage } from "@/services/apiSistema"
import { Sistema } from "@/types/sistemas"
import { Empresa } from "@/types/empresas"
import { EmpresaSistema } from "@/types/empresaSistema"
import { getEmpresas } from "@/services/apiEmpresa"
import { createEmpresaSistema, getEmpresaSistemas, updateEmpresaSistema, deleteEmpresaSistema } from "@/services/apiEmpresaSistema"
import { useAlert } from "@/contexts/AlertContext"

import EntityForm from "@/components/form/EntityForm"
import FormFieldWrapper from "@/components/form/FormFieldWrapper"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { DialogContent } from "@/components/ui/dialog"
import { Select } from "@/components/ui/select"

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

import { toast } from "sonner"

type SistemaFormValues = z.infer<typeof sistemaSchema> & {
    files?: File[]
}

type SistemaFormProps = {
    sistema?: Sistema
    onSuccess?: () => void
    closeModal?: () => void
}

export default function SistemasForm({ sistema, onSuccess, closeModal }: SistemaFormProps): ReactElement {
    const isEditing = !!sistema;
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [imagenPrevia, setImagenPrevia] = useState<string | null>(null);
    const [empresas, setEmpresas] = useState<Empresa[]>([]);
    const [selectedEmpresa, setSelectedEmpresa] = useState<number | null>(null);

    const handleSubmitRelacion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!sistema || !selectedEmpresa) {
            toast.error('Por favor seleccione una empresa');
            return;
        }
        
        try {
            const relacionData = {
                id_empresa: selectedEmpresa,
                id_sistema: sistema.idSistema,
                fecha_inicio: new Date().toISOString().split('T')[0],
                fecha_fin: '',
                es_activo: true
            };

            // Verificar si ya existe una relación para este sistema
            const relacionesExistentes = await getEmpresaSistemas(1, 1000);
            const relacionExistente = relacionesExistentes.data?.find(
                rel => rel.idSistema === sistema.idSistema
            );

            if (relacionExistente) {
                await updateEmpresaSistema(
                    relacionExistente.idEmpresa,
                    sistema.idSistema,
                    relacionData
                );
                toast.success('Relación actualizada correctamente');
            } else {
                await createEmpresaSistema(relacionData);
                toast.success('Relación creada correctamente');
            }

            if (onSuccess) onSuccess();
            if (closeModal) closeModal();

        } catch (error) {
            console.error('Error al guardar la relación:', error);
            toast.error('Error al guardar la relación');
        }
    };

    const form = useForm<SistemaFormValues>({
        resolver: zodResolver(sistemaSchema) as any,
        defaultValues: {
            nombre: sistema?.nombre || "",
            descripcion: sistema?.descripcion || "",
            version: sistema?.version || "",
            es_activo: sistema?.esActivo || false,
            files: [],
        }
    })

    useEffect(() => {
        const cargarImagen = async () => {
            if (!sistema?.imgSistema) return;
            
            try {
                const baseUrl = process.env.API_BASE_URL || '';
                const imageUrl = sistema.imgSistema.startsWith('http') 
                    ? sistema.imgSistema
                    : sistema.imgSistema.startsWith('/')
                        ? `${baseUrl}${sistema.imgSistema}`
                        : `${baseUrl}/${sistema.imgSistema}`;

                const response = await fetch(imageUrl, { credentials: 'include' });
                if (!response.ok) return;

                const blob = await response.blob();
                const nombre = sistema.imgSistema.split('/').pop() || 'logo.jpg';
                const archivoSimulado = new File([blob], nombre, { type: blob.type });
                
                setFile(archivoSimulado);
                setImagenPrevia(URL.createObjectURL(blob));
            } catch (error) {
                console.error('Error al cargar la imagen:', error);
                setImagenPrevia('/placeholder-logo.png');
            }
        };
        cargarImagen();
    }, [sistema])

    useEffect(() => {
        const cargarEmpresas = async () => {
            try {
                const response = await getEmpresas(1, 1000); // Obtener todas las empresas
                setEmpresas(response.data || []);
            } catch (error) {
                console.error('Error al cargar empresas:', error);
            }
        };
        cargarEmpresas();
    }, []);

    useEffect(() => {
        const cargarEmpresaDelSistema = async () => {
            if (isEditing && sistema) {
                try {
                    // Primero intentar sin parámetros opcionales para evitar el error 400
                    const response = await getEmpresaSistemas(1, 1000);
                    if (response.data && response.data.length > 0) {
                        // Filtrar manualmente por idSistema
                        const empresaSistema = response.data.find(item => item.idSistema === sistema.idSistema);
                        if (empresaSistema) {
                            setSelectedEmpresa(empresaSistema.idEmpresa);
                        }
                    }
                } catch (error) {
                    console.error('Error al cargar empresa del sistema:', error);
                }
            }
        };
        cargarEmpresaDelSistema();
    }, [sistema, isEditing]);

    const preparePayload = (data: SistemaFormValues, imgSistema: string, id_imagen?: number) => {
        const { files, ...formData } = data;
        return {
            ...formData,
            img_sistema: imgSistema,
        };
    };

    const handlePostSubmit = () => {
        if (closeModal) closeModal();
        if (onSuccess) setTimeout(() => onSuccess(), 600);
    };

    const handleImageUpload = async (file: File, existingImageId?: number): Promise<{ ruta: string; idImagen: number }> => {
        try {
            if (existingImageId) {
                await updateImage(existingImageId, file);
                return { ruta: '', idImagen: existingImageId };
            }
            const response = await uploadImage(file);
            return { ruta: response.ruta, idImagen: response.idImagen };
        } catch (error) {
            console.error('Error al subir la imagen:', error);
            throw new Error('Error al procesar la imagen');
        }
    };

    const handleCreateSistema = async (data: SistemaFormValues, imgSistema: string, id_imagen?: number) => {
        const payload = preparePayload(data, imgSistema, id_imagen);
        return await createSistema(payload);
    };

    const handleUpdateSistema = async (sistemaId: number, data: SistemaFormValues, imgSistema: string, id_imagen?: number) => {
        const payload = preparePayload(data, imgSistema, id_imagen);
        return await updateSistema(sistemaId, payload);
    };

    const handleFormSubmit = async (data: SistemaFormValues) => {
        try {
            setLoading(true);
            let imSistema = sistema?.imgSistema || "";
            let id_imagen: number | undefined = undefined;
            const file = data.files?.[0];

            if (file) {
                console.log('DEBUG: Subiendo imagen...');
                const { ruta, idImagen } = await handleImageUpload(file);
                imSistema = ruta;
                id_imagen = idImagen;
                console.log('DEBUG: Imagen subida:', { ruta, idImagen });
            } else {
                console.log('DEBUG: No hay archivo para subir');
            }

            if (isEditing && sistema) {
                await handleEditFlow(data, file, imSistema, id_imagen);
            } else {
                await handleCreateFlow(data, file, imSistema, id_imagen);
            }
            handlePostSubmit();
        } catch (error) {
            setLoading(false);
            console.error('Error inesperado en handleFormSubmit:', error);
            toast.error('Error inesperado', {
                description: 'Ocurrió un error al procesar la solicitud',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEditFlow = async (data: SistemaFormValues, file: File | undefined, imSistema: string, id_imagen?: number) => {
        try {
            if (file) {
                const { ruta, idImagen } = await handleImageUpload(file, id_imagen);
                if (ruta) imSistema = ruta;
                if (idImagen) id_imagen = idImagen;
            }

            // Actualizar el sistema
            await handleUpdateSistema(sistema!.idSistema, data, imSistema, id_imagen);

            // Manejar la relación empresa-sistema
            try {
                const response = await getEmpresaSistemas(1, 1000);
                const relacionActual = response.data && response.data.length > 0
                    ? response.data.find(item => item.idSistema === sistema!.idSistema)
                    : null;

                if (selectedEmpresa && relacionActual) {
                    // Actualizar la relación existente - transformar a snake_case para el API
                    await updateEmpresaSistema(relacionActual.idEmpresa, sistema!.idSistema, {
                        fecha_inicio: relacionActual.fechaInicio,
                        fecha_fin: relacionActual.fechaFin,
                        es_activo: relacionActual.esActivo
                    } as any);
                } else if (selectedEmpresa && !relacionActual) {
                    // Crear nueva relación - transformar a snake_case para el API
                    await createEmpresaSistema({
                        id_empresa: selectedEmpresa,
                        id_sistema: sistema!.idSistema,
                        fecha_inicio: new Date().toISOString(),
                        fecha_fin: new Date().toISOString(),
                        es_activo: true
                    } as any);
                } else if (!selectedEmpresa && relacionActual) {
                    // Eliminar la relación existente
                    await deleteEmpresaSistema(relacionActual.idEmpresa, sistema!.idSistema);
                }
            } catch (error) {
                console.error('Error al gestionar relación empresa-sistema:', error);
                toast.warning('Sistema actualizado pero hubo un error con la asignación de empresa');
            }
        } catch (error) {
            throw new Error('Error al actualizar el sistema');
        }
    };

    const handleCreateFlow = async (data: SistemaFormValues, file: File | undefined, imSistema: string, id_imagen?: number) => {
        try {
            if (file) {
                const { ruta, idImagen } = await handleImageUpload(file);
                imSistema = ruta;
                id_imagen = idImagen;
            }

            // Crear el sistema primero
            const nuevoSistema = await handleCreateSistema(data, imSistema, id_imagen);

            // Si se seleccionó una empresa, crear la relación empresa-sistema
            if (selectedEmpresa) {
                try {
                    await createEmpresaSistema({
                        id_empresa: selectedEmpresa,
                        id_sistema: nuevoSistema.idSistema,
                        fecha_inicio: new Date().toISOString().split('T')[0],
                        fecha_fin: new Date().toISOString().split('T')[0],
                        es_activo: true
                    } as any);
                    toast.success('Sistema creado y asignado a la empresa correctamente');
                } catch (error) {
                    console.error('Error al asignar sistema a empresa:', error);
                    toast.warning('Sistema creado pero no se pudo asignar a la empresa');
                }
            } else {
                toast.success('Sistema creado correctamente');
            }
        } catch (error) {
            if (id_imagen) await deleteImage(id_imagen);
            throw new Error('Error al crear el sistema');
        }
    };

    const onSubmit = async (data: SistemaFormValues) => {
        return handleFormSubmit(data);
    }

    return (
        <DialogContent className="md:min-w-[700px] max-h-[90vh] overflow-y-auto">
            <EntityForm<SistemaFormValues>
                title={isEditing ? "Editar sistema" : "Registrar Nuevo Sistema"}
                titleClassName="text-xl font-semibold text-center text-[#0C4A6E] mb-6"
                form={form}
                onSubmit={onSubmit}
                isEditing={isEditing}
                isSubmitting={loading}
                onCancel={closeModal}
            >
                <div className="grid gap-5">
                    <div className="grid gap-4">
                        {/* Nombre del Sistema */}
                        <FormFieldWrapper
                            name="nombre"
                            control={form.control}
                            label="Nombre del sistema"
                            error={form.formState.errors?.nombre?.message as string}
                        >
                            <Input
                                placeholder="Ingrese el nombre del sistema"
                                {...form.register('nombre')}
                            />
                        </FormFieldWrapper>

                        {/* Versión */}
                        <FormFieldWrapper
                            name="version"
                            control={form.control}
                            label="Versión"
                            error={form.formState.errors?.version?.message as string}
                        >
                            <Input
                                placeholder="Ej: 1.0.0"
                                {...form.register('version')}
                            />
                        </FormFieldWrapper>

                        {/* Descripción */}
                        <FormFieldWrapper
                            name="descripcion"
                            control={form.control}
                            label="Descripción"
                            error={form.formState.errors?.descripcion?.message as string}
                            className="col-span-2"
                        >
                            <textarea
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Ingrese una descripción del sistema"
                                {...form.register('descripcion')}
                                rows={3}
                            />
                        </FormFieldWrapper>

                        {/* Empresa Asignada */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Empresa asignada
                            </label>
                            <Select
                                value={selectedEmpresa?.toString() || ""}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedEmpresa(e.target.value ? parseInt(e.target.value) : null)}
                                placeholder="Seleccione una empresa (opcional)"
                                options={empresas.map((empresa) => ({
                                    value: empresa.idEmpresa.toString(),
                                    label: empresa.razonSocial

                                }))}
                            />

                        </div>

                        {/* Imagen del Sistema */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Imagen del sistema
                            </label>
                            <FileUpload
                                value={file ? [file] : []}
                                onValueChange={(files) => {
                                    if (files.length > 0) {
                                        setFile(files[0]);
                                        setImagenPrevia(URL.createObjectURL(files[0]));
                                        form.setValue('files', [files[0]]);
                                    } else {
                                        setFile(null);
                                        setImagenPrevia(null);
                                        form.setValue('files', []);
                                    }
                                }}
                                maxFiles={1}
                                className="space-y-2"
                            >
                                <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed p-6">
                                    {imagenPrevia ? (
                                        <div className="relative">
                                            <img
                                                src={imagenPrevia}
                                                alt="Vista previa"
                                                className="h-40 w-40 object-contain rounded-md"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-destructive/80 p-0 text-white hover:bg-destructive"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFile(null);
                                                    setImagenPrevia(null);
                                                    form.setValue('files', []);
                                                }}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <FileUploadDropzone>
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <CloudUpload className="h-10 w-10 text-muted-foreground" />
                                                <div className="text-sm text-muted-foreground">
                                                    <span className="font-medium text-primary">Haz clic para subir</span> o arrastra una imagen
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    PNG, JPG, JPEG (máx. 2MB)
                                                </p>
                                            </div>
                                        </FileUploadDropzone>
                                    )}
                                </div>
                            </FileUpload>
                        </div>

                        {/* Estado Activo */}
                        <div className="flex items-center space-x-2 pt-2">
                            <Switch
                                id="es_activo"
                                checked={form.watch('es_activo')}
                                onCheckedChange={(checked) => form.setValue('es_activo', checked)}
                            />
                            <label
                                htmlFor="es_activo"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Sistema activo
                            </label>
                        </div>
                    </div>
                </div>
            </EntityForm>
        </DialogContent>
    );
}