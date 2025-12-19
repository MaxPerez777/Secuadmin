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
import { Button } from "@/components/ui/button"
import { DialogContent } from "@/components/ui/dialog"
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
import { Checkbox } from "@mui/material"

// 1. Tipos mejorados
type SistemaFormValues = z.infer<typeof sistemaSchema> & {
    files?: File[];
    idEmpresa?: number;
    fechaInicio?: string;
    fechaFin?: string;
    esActivo?: boolean;
};

interface SistemaFormProps {
    sistema?: Sistema;
    onSuccess?: () => void;
    closeModal?: () => void;
}

type EmpresaSistemaPayload = {
    id_empresa: number;
    id_sistema: number;
    fecha_inicio: string;
    fecha_fin: string;
    es_activo: boolean;
};


// 2. Componente principal
export default function SistemasForm({ sistema, onSuccess, closeModal }: SistemaFormProps) {
    console.log('SistemasForm renderizado - prop sistema:', sistema);
    console.log('isEditing:', !!sistema);

    // Estados
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [imagenPrevia, setImagenPrevia] = useState<string | null>(null);
    const [empresas, setEmpresas] = useState<Empresa[]>([]);
    const [sistemaState, setSistema] = useState<Sistema | null>(null);
    const [relacionEmpresa, setRelacionEmpresa] = useState<EmpresaSistema | null>(null);
    const isEditing = !!sistema;

    // Inicialización del formulario
    const form = useForm<SistemaFormValues>({
        resolver: zodResolver(sistemaSchema),
        defaultValues: {
            nombre: "",
            descripcion: "",
            version: "",
            esActivo: true,
            files: [],
            idEmpresa: undefined,
            // Establecer fecha de inicio como hoy y fecha de fin en 1 año
            fechaInicio: new Date().toISOString().split('T')[0],
            fechaFin: "",
        }
    });

    // Efectos
    useEffect(() => {
        console.log('useEffect principal - sistema?.idSistema:', sistema?.idSistema);
        const cargarDatos = async () => {
            // Cargar empresas siempre
            await cargarEmpresas();

            // Cargar datos iniciales solo si está editando
            if (isEditing) {
                await cargarDatosIniciales();
            }
        };
        cargarDatos();
    }, [sistema?.idSistema])

    // Funciones auxiliares
    const cargarEmpresas = async () => {
        try {
            const response = await getEmpresas(1, 1000);
            setEmpresas(response.data || []);
        } catch (error) {
            console.error('Error al cargar empresas:', error);
            toast.error('Error al cargar la lista de empresas');
        }
    };

    const cargarDatosIniciales = async () => {
        if (!sistema?.idSistema) return;

        // 1. Datos del sistema
        form.reset({
            nombre: sistema.nombre ?? "",
            descripcion: sistema.descripcion ?? "",
            version: sistema.version ?? "",
            esActivo: sistema.esActivo ?? true,
            files: [],
            idEmpresa: undefined,
            fechaInicio: "",
            fechaFin: "",
        });

        // 2. Relación empresa-sistema
        const relaciones = await getEmpresaSistemas(1, 1000);
        const relacion = relaciones.data?.find(
            r => r.idSistema === sistema.idSistema
        );

        if (relacion) {
            form.setValue('idEmpresa', relacion.idEmpresa);
            form.setValue(
                'fechaInicio',
                new Date(relacion.fechaInicio).toISOString().split('T')[0]
            );
            form.setValue(
                'fechaFin',
                relacion.fechaFin
                    ? new Date(relacion.fechaFin).toISOString().split('T')[0]
                    : ''
            );
            form.setValue('esActivo', relacion.esActivo ?? true);
        }
    };


    // Manejo de imágenes
    const handleFileChange = (files: File[]) => {
        if (files.length > 0) {
            const selectedFile = files[0];
            setFile(selectedFile);
            setImagenPrevia(URL.createObjectURL(selectedFile));
            form.setValue('files', [selectedFile]);
        }
    };

    // Manejo de la relación empresa-sistema (fuera de onSubmit)
    const manejarRelacionEmpresa = async (
        idSistema: number,
        relacion: {
            idEmpresa: number;
            fechaInicio: string;
            fechaFin: string;
            esActivo: boolean;
        }
    ) => {
        try {
            // Obtener relaciones existentes
            const relaciones = await getEmpresaSistemas(1, 1000);
            const relacionExistente = relaciones.data?.find(r => r.idSistema === idSistema);

            const payload: EmpresaSistemaPayload = {
                id_empresa: relacion.idEmpresa,
                id_sistema: idSistema,
                fecha_inicio: relacion.fechaInicio,
                fecha_fin: relacion.fechaFin ? new Date(relacion.fechaFin).toISOString() : '',
                es_activo: relacion.esActivo
            };

            console.log('Payload enviado a API:', payload);
            console.log('idSistema recibido:', idSistema, 'tipo:', typeof idSistema);
            console.log('relacion.idEmpresa:', relacion.idEmpresa, 'tipo:', typeof relacion.idEmpresa);
            console.log('relacionExistente:', relacionExistente);

            if (relacionExistente) {
                // Si la empresa cambió, eliminar la relación anterior y crear una nueva
                if (relacionExistente.idEmpresa !== relacion.idEmpresa) {
                    console.log('Cambiando de empresa - eliminando relación anterior');
                    await deleteEmpresaSistema(relacionExistente.idEmpresa, relacionExistente.idSistema);
                    console.log('Creando nueva relación con empresa:', relacion.idEmpresa);
                    await createEmpresaSistema(payload as any);
                } else {
                    // Actualizar relación existente (misma empresa)
                    console.log('Actualizando relación existente');
                    try {
                        await updateEmpresaSistema(payload.id_empresa, payload.id_sistema, payload as any);
                    } catch (updateError) {
                        console.error('Error al actualizar, intentando crear nueva relación:', updateError);
                        // Si falla la actualización, intentamos crear una nueva relación
                        console.log('Creando nueva relación como fallback');
                        await createEmpresaSistema(payload as any);
                    }
                }
            } else {
                // Crear nueva relación
                console.log('Creando nueva relación');
                await createEmpresaSistema(payload as any);
            }
        } catch (error) {
            console.error('Error al actualizar la relación:', error);
            throw error;
        }
    };

    // onSubmit del formulario
    const onSubmit = async (data: SistemaFormValues) => {
        try {
            setLoading(true);

            // 1. Guardar/Actualizar sistema
            const sistemaData = {
                nombre: data.nombre,
                descripcion: data.descripcion,
                version: data.version,
                es_activo: data.esActivo, // correspondencia snake_case en API del sistema
            };

            let sistemaGuardado: Sistema | { message: string; data: Sistema };

            if (isEditing && sistema?.idSistema) {
                sistemaGuardado = await updateSistema(sistema.idSistema, sistemaData);
                if (file) await updateImage(sistema.idSistema, file);
            } else {
                sistemaGuardado = await createSistema(sistemaData);
                console.log('sistemaGuardado después de crear:', sistemaGuardado);
                if (file) await uploadImage(file);
            }

            // Extraer el ID correcto del sistema guardado
            const idSistemaGuardado = 'data' in sistemaGuardado
                ? (sistemaGuardado as unknown as { message: string; data: Sistema }).data.idSistema
                : (sistemaGuardado as Sistema).idSistema;
            console.log('sistemaGuardado.idSistema:', idSistemaGuardado);

            // 2. Manejo de relación empresa-sistema (después de obtener sistemaGuardado.idSistema)

            // Caso 1: Nuevo sistema con empresa seleccionada
            if (!isEditing && data.idEmpresa) {
                console.log('Nuevo sistema con empresa, creando relación');
                await manejarRelacionEmpresa(idSistemaGuardado, {
                    idEmpresa: data.idEmpresa,
                    fechaInicio: data.fechaInicio || new Date().toISOString(),
                    fechaFin: data.fechaFin || '',
                    esActivo: data.esActivo ?? true
                });
            }
            // Caso 2: Editando sistema y se seleccionó una empresa DIFERENTE o hay cambios en las fechas
            else if (isEditing && data.idEmpresa && sistema?.idSistema) {
                // Obtener la relación existente para comparar
                const relaciones = await getEmpresaSistemas(1, 1000);
                const relacionExistente = relaciones.data?.find(r => r.idSistema === sistema.idSistema);

                if (relacionExistente && relacionExistente.idEmpresa !== data.idEmpresa) {
                    console.log('Cambiando de empresa - eliminando relación anterior y creando nueva');
                    await deleteEmpresaSistema(relacionExistente.idEmpresa, relacionExistente.idSistema);
                    await manejarRelacionEmpresa(idSistemaGuardado, {
                        idEmpresa: data.idEmpresa,
                        fechaInicio: data.fechaInicio || new Date().toISOString(),
                        fechaFin: data.fechaFin || '',
                        esActivo: data.esActivo ?? true
                    });
                } else if (!relacionExistente) {
                    console.log('No existía relación, creando nueva');
                    await manejarRelacionEmpresa(idSistemaGuardado, {
                        idEmpresa: data.idEmpresa,
                        fechaInicio: data.fechaInicio || new Date().toISOString(),
                        fechaFin: data.fechaFin || '',
                        esActivo: data.esActivo ?? true
                    });
                } else {
                    // Es la misma empresa - verificar si cambiaron las fechas o el estado
                    const fechaInicioFormateada = data.fechaInicio ? new Date(data.fechaInicio).toISOString().split('T')[0] : '';
                    const fechaFinFormateada = data.fechaFin ? new Date(data.fechaFin).toISOString().split('T')[0] : '';
                    const fechaInicioExistente = relacionExistente.fechaInicio ? new Date(relacionExistente.fechaInicio).toISOString().split('T')[0] : '';
                    const fechaFinExistente = relacionExistente.fechaFin ? new Date(relacionExistente.fechaFin).toISOString().split('T')[0] : '';

                    const fechasCambiaron = fechaInicioFormateada !== fechaInicioExistente ||
                        fechaFinFormateada !== fechaFinExistente ||
                        relacionExistente.esActivo !== (data.esActivo ?? true);

                    if (fechasCambiaron) {
                        console.log('Misma empresa pero fechas/estado cambiaron - actualizando relación');
                        await manejarRelacionEmpresa(idSistemaGuardado, {
                            idEmpresa: data.idEmpresa,
                            fechaInicio: data.fechaInicio || new Date().toISOString(),
                            fechaFin: data.fechaFin || '',
                            esActivo: data.esActivo ?? true
                        });
                    } else {
                        console.log('Misma empresa y sin cambios en fechas/estado, omitiendo manejo de relación');
                    }
                }
            }
            // Caso 3: Editando sistema sin seleccionar empresa (no tocar relación)
            else {
                console.log('Editando sistema sin modificar relación empresa-sistema');
            }

            toast.success('Sistema guardado correctamente');
            onSuccess?.();
            closeModal?.();

        } catch (error) {
            console.error('Error al guardar el sistema:', error);
            toast.error('Error al guardar el sistema');
        } finally {
            setLoading(false);
        }
    };


    // Render del formulario
    return (
        <DialogContent className="w-full md:min-w-[250px] max-h-[90vh] md:max-h-[110vh] overflow-y-auto">
            <EntityForm<SistemaFormValues>
                title={isEditing ? `Editando Sistema: ${sistema?.nombre}` : "Registrar Sistema"}
                form={form}
                onSubmit={onSubmit}
                isEditing={isEditing}
                isSubmitting={loading}
                onCancel={closeModal}
            >
                <div className="space-y-2 p-2 md:p-4">
                    {/* Nombre / Empresa */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                        <FormFieldWrapper name="nombre" control={form.control} label="Nombre del Sistema">
                            <Input
                                type="text"
                                placeholder="Inmobis"
                                {...form.register("nombre")}
                                className="w-full max-w-xs h-10 md:h-12 rounded-md border bg-background px-3 text-sm md:text-base"
                            />
                        </FormFieldWrapper>

                        <FormFieldWrapper name="idEmpresa" control={form.control} label="Asignar Empresa">
                            <select
                                {...form.register("idEmpresa", { valueAsNumber: true })}
                                className="w-full max-w-xs h-10 md:h-12 rounded-md border border-input bg-background px-3 text-sm md:text-base cursor-pointer"
                            >
                                <option value="">Seleccione una empresa</option>
                                {empresas.map((empresa) => (
                                    <option 
                                        key={empresa.idEmpresa} 
                                        value={empresa.idEmpresa}
                                        className="bg-white text-[#313A71] cursor-pointer"
                                    >
                                        {empresa.razonSocial}
                                    </option>
                                ))}
                            </select>
                        </FormFieldWrapper>
                    </div>

                    {/* Descripción */}
                    <FormFieldWrapper name="descripcion" control={form.control} label="Descripción">
                        <textarea
                            className="w-full min-h-[100px] md:min-h-[100px] rounded-md border p-2 text-sm md:text-base"
                            placeholder="Sistema de la empresa Inmobis"
                            {...form.register("descripcion")}
                        />
                    </FormFieldWrapper>

                    {/* Fechas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormFieldWrapper name="fechaInicio" control={form.control} label="Fecha de Inicio">
                            <Input type="date" {...form.register("fechaInicio")}
                            className="border-input cursor-text h-10 md:h-12 text-sm md:text-base" />
                        </FormFieldWrapper>

                        <FormFieldWrapper name="fechaFin" control={form.control} label="Fecha Final">
                            <Input type="date" {...form.register("fechaFin")} 
                            className="border-input cursor-text h-10 md:h-12 text-sm md:text-base"/>
                        </FormFieldWrapper>
                    </div>

                    {/* Versión / Activo */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                        <FormFieldWrapper name="version" control={form.control} label="Versión del sistema">
                            <Input type="text" placeholder="0.0.0" {...form.register("version")} className="h-10 md:h-12 text-sm md:text-base" />
                        </FormFieldWrapper>

                        <FormFieldWrapper name="esActivo" control={form.control} label="Activo">
                            <div className="flex items-center gap-2 mt-2">
                                <Checkbox
                                    checked={form.watch("esActivo") ?? true}
                                    onChange={(event) =>
                                        form.setValue("esActivo", event.target.checked)
                                    }
                                />
                            </div>
                        </FormFieldWrapper>
                    </div>

                    {/* Imagen */}
                    <FormFieldWrapper name="files" control={form.control} label="Imagen Sistema">
                        <FileUpload
                            value={file ? [file] : []}
                            onValueChange={handleFileChange}
                        >
                            {imagenPrevia ? (
                                <div className="relative w-fit">
                                    <img
                                        src={imagenPrevia}
                                        className="max-h-40 rounded-md border"
                                        alt="preview"
                                    />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="icon"
                                        className="absolute -top-2 -right-2 h-6 w-6 bg-white text-black cursor-pointer border border-gray-400 hover:border-orange-400"
                                        onClick={() => {
                                            setFile(null);
                                            setImagenPrevia(null);
                                            form.setValue("files", []);
                                        }}
                                    >
                                        ✕
                                    </Button>
                                </div>
                            ) : (
                                <FileUploadDropzone className="cursor-pointer">
                                    <div className="flex flex-col items-center justify-center gap-2 py-3 text-center border border-dashed rounded-md cursor-pointer">
                                        <CloudUpload className="h-8 w-8 text-muted-foreground cursor-pointer" />
                                        <p className="text-sm text-muted-foreground">
                                            Arrastra y suelta los archivos que deseas subir o selecciona los archivos
                                        </p>
                                </div>
                            </FileUploadDropzone>
                        )}
                    </FileUpload>
                </FormFieldWrapper>
            </div>
        </EntityForm>
    </DialogContent>
);

}