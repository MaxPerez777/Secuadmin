export interface DetalleUsuario {
    id: number;
    idUsuario: number;
    idUsuarioEmpresa: number | null;
    fechaInicio: string | Date;
    fechaFin?: string | Date | null;
    estado: boolean;
    createdAt: string | Date;
    updatedAt: string | Date;
    usuario?: {
        idUsuario: number;
        username: string;
    };
}

