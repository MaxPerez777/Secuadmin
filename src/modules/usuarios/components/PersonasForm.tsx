import { useForm } from "react-hook-form"
import { z } from "zod"
import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Persona } from "@/types/persona"
import { createPersona, updatePersona, getPersonas } from "@/services/apiPersona"
import { getTiposDocumento } from "@/services/apiTipoDocumento"
import { getTiposGenero } from "@/services/apiTipoGenero"
import { TipoDocumento } from "@/types/tipoDocumento"
import { TipoGenero } from "@/types/tipoGenero"
import { useAlert } from "@/contexts/AlertContext"

import EntityForm from "@/components/form/EntityForm"
import FormFieldWrapper from "@/components/form/FormFieldWrapper"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DialogContent } from "@/components/ui/dialog"

import  {personaSchema}  from "@/schemas/personaSchema"

type PersonaFormValues = z.infer<typeof personaSchema>;

interface PersonasFormProps {
    persona?: Persona;
    onSuccess?: () => void;
    closeModal?: () => void;
}

export default function PersonasForm({ persona, onSuccess, closeModal }: PersonasFormProps) {
    const { showAlert } = useAlert();
    const [loading, setLoading] = useState(false);
    const [tiposDocumento, setTiposDocumento] = useState<TipoDocumento[]>([]);
    const [tiposGenero, setTiposGenero] = useState<TipoGenero[]>([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const isEditing = !!persona;

    // Inicialización del formulario
    const form = useForm<PersonaFormValues>({
        resolver: zodResolver(personaSchema) as any,
        defaultValues: {
            nombre: "",
            apellidoPaterno: "",
            apellidoMaterno: "",
            numeroDocumento: "",
            id_tipo_documento: undefined,
            telefonoPrincipal: "",
            telefonoSecundario: "",
            direccion: "",
            fechaNacimiento: "",
            correoElectronico: "",
            idTipoGenero: undefined,
        }
    });

    // Efecto para cargar datos iniciales en modo edición
    useEffect(() => {
        if (isEditing && persona && !loadingOptions) {
            form.reset({
                nombre: persona.nombre ?? "",
                apellidoPaterno: persona.apellidoPaterno ?? "",
                apellidoMaterno: persona.apellidoMaterno ?? "",
                numeroDocumento: persona.numeroDocumento ?? "",
                id_tipo_documento: persona.idTipoDocumento ?? 1,
                correoElectronico: persona.correoElectronico ?? "",
                telefonoPrincipal: persona.telefonoPrincipal ?? "",
                telefonoSecundario: persona.telefonoSecundario ?? "",
                direccion: persona.direccion ?? "",
                fechaNacimiento: persona.fechaNacimiento ? new Date(persona.fechaNacimiento).toISOString().split('T')[0] : "",
                idTipoGenero: persona.idTipoGenero,
            });
        }
    }, [persona, isEditing, form, loadingOptions]);

    // Efecto para cargar tipos de documento y géneros
    useEffect(() => {
        const loadOptions = async () => {
            try {
                setLoadingOptions(true);
                const [tiposDocResponse, tiposGenResponse] = await Promise.all([
                    getTiposDocumento(1, 10),
                    getTiposGenero(1, 5)
                ]);
                
                setTiposDocumento(tiposDocResponse.data);
                setTiposGenero(tiposGenResponse.data);
            } catch (error) {
                console.error('Error al cargar opciones:', error);
                showAlert('error', 'Error', 'No se pudieron cargar las opciones de tipo de documento y género');
            } finally {
                setLoadingOptions(false);
            }
        };

        loadOptions();
    }, [showAlert]);

    // Manejo del envío del formulario
    const onSubmit = async (data: PersonaFormValues) => {
        try {
            setLoading(true);

            const personaData = {
                nombre: data.nombre,
                apellido_paterno: data.apellidoPaterno,
                apellido_materno: data.apellidoMaterno || "",
                numero_documento: data.numeroDocumento,
                id_tipo_documento: data.id_tipo_documento || 1,
                correo_electronico: data.correoElectronico || "",
                telefono_principal: data.telefonoPrincipal || "",
                telefono_secundario: data.telefonoSecundario || "",
                direccion: data.direccion || "",
                fecha_nacimiento: data.fechaNacimiento ? new Date(data.fechaNacimiento).toISOString() : "",
                id_tipo_genero: data.idTipoGenero,
            };

            if (isEditing && persona?.idPersona) {
                await updatePersona(persona.idPersona, personaData);
                showAlert('success', 'Éxito', 'Persona actualizada correctamente');
            } else {
                await createPersona(personaData);
                showAlert('success', 'Éxito', 'Persona creada correctamente');
            }

            onSuccess?.();
            closeModal?.();

        } catch (error) {
            console.error('Error al guardar la persona:', error);
            showAlert('error', 'Error', `Error al guardar la persona: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DialogContent className="w-full md:min-w-[400px] max-h-[90vh] overflow-y-auto">
            <EntityForm<PersonaFormValues>
                title={isEditing ? `Editando Persona: ${persona?.nombre} ${persona?.apellidoPaterno}` : "Registrar Persona"}
                form={form}
                onSubmit={onSubmit}
                isEditing={isEditing}
                isSubmitting={loading}
                onCancel={closeModal}
            >
                <div className="space-y-6 p-6">
                    {/* Información Personal */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Información Personal</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormFieldWrapper name="nombre" control={form.control} label="Nombres">
                                <Input
                                    type="text"
                                    placeholder="Nombres"
                                    {...form.register("nombre")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="apellidoPaterno" control={form.control} label="Apellido Paterno">
                                <Input
                                    type="text"
                                    placeholder="Primer Apellido"
                                    {...form.register("apellidoPaterno")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="apellidoMaterno" control={form.control} label="Apellido Materno">
                                <Input
                                    type="text"
                                    placeholder="Segundo Apellido"
                                    {...form.register("apellidoMaterno")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="fechaNacimiento" control={form.control} label="Fecha de Nacimiento">
                                <Input
                                    type="date"
                                    {...form.register("fechaNacimiento")}
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>
                        </div>
                    </div>

                    {/* Documentación */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Documentación</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormFieldWrapper name="id_tipo_documento" control={form.control} label="Tipo de Documento">
                                <Select
                                    {...form.register("id_tipo_documento", { valueAsNumber: true })}
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm cursor-pointer"
                                    disabled={loadingOptions}
                                    options={[
                                        { value: "", label: loadingOptions ? "Cargando..." : "Seleccionar" },
                                        ...tiposDocumento.map((tipo) => ({
                                            value: tipo.id_tipo_documento.toString(),
                                            label: tipo.codigo
                                        }))
                                    ]}
                                    placeholder="Seleccionar"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="numeroDocumento" control={form.control} label="Número de Documento">
                                <Input
                                    type="text"
                                    placeholder="Número de Documento"
                                    {...form.register("numeroDocumento")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="idTipoGenero" control={form.control} label="Género">
                                <Select
                                    {...form.register("idTipoGenero", { valueAsNumber: true })}
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm cursor-pointer"
                                    disabled={loadingOptions}
                                    options={[
                                        { value: "", label: loadingOptions ? "Cargando..." : "Seleccionar" },
                                        ...tiposGenero.map((genero) => ({
                                            value: genero.idTipoGenero.toString(),
                                            label: genero.nombre
                                        }))
                                    ]}
                                    placeholder="Seleccionar"
                                />
                            </FormFieldWrapper>
                        </div>
                    </div>

                    {/* Información de Contacto */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Información de Contacto</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormFieldWrapper name="correoElectronico" control={form.control} label="Correo Electrónico">
                                <Input
                                    type="email"
                                    placeholder="correo@example.com"
                                    {...form.register("correoElectronico")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="telefonoPrincipal" control={form.control} label="Teléfono Principal">
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="Número de Teléfono"
                                    {...form.register("telefonoPrincipal")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>

                            <FormFieldWrapper name="telefonoSecundario" control={form.control} label="Teléfono Secundario (Opcional)">
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="Número de Teléfono"
                                    {...form.register("telefonoSecundario")}
                                    className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                                />
                            </FormFieldWrapper>
                        </div>
                    </div>

                    {/* Dirección */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#10174B] border-b pb-2">Ubicación</h3>
                        <FormFieldWrapper name="direccion" control={form.control} label="Dirección">
                            <textarea
                                className="w-full min-h-[100px] rounded-md border p-3 text-sm resize-none"
                                placeholder="Av. Principal 123, Lima, Perú"
                                {...form.register("direccion")}
                            />
                        </FormFieldWrapper>
                    </div>
                </div>
            </EntityForm>
        </DialogContent>
    );
}