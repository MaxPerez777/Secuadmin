import {useForm} from "react-hook-form"
import { z } from "zod"
import { useState, useEffect, ReactElement } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { sistemaSchema } from "@/schemas/sistema"
import { createSistema, updateSistema } from "@/services/apiSistema"
import { Sistema } from "@/types/sistemas"
import { useAlert } from "@/contexts/AlertContext"

import EntityForm from "@/components/form/EntityForm"
import FormFieldWrapper from "@/components/form/FormFieldWrapper"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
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

    const { showAlert } = useAlert();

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
        //manejo de imagen del sistema, en proceso....
    }, [sistema])

    const handlePostSubmit = () => {
        if (closeModal) closeModal();
        if (onSuccess) setTimeout(() => onSuccess(), 600);
    };

    return (
        <DialogContent className="md:min-w-[700px] max-h-[90vh] overflow-y-auto">
            
        </DialogContent>
    );
}