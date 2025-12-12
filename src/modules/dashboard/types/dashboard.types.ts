// src/modules/dashboard/types/dashboard.types.ts
import { Distrito } from '../../../types/distritos';


export interface LocationData {
  name: string;
  value: number;
  color: string;
}

export interface LocationChartProps {
  data?: Distrito[]; // Datos del microservicio
  isLoading?: boolean;
  error?: string | null;
}

export interface UsersStats {
  usuariosActivos: number;
  adminsActivos: number;
  total: number;
}
// Para el gráfico de super administradores
export interface SuperAdminChartProps {
  usuariosActivos: number;
  adminsActivos: number;
  total: number;
  isLoading?: boolean;
  error?: string | null;
}