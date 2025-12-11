import axios from 'axios';

export interface Asistencia {
  user_id: string;
  nombre: string;
  timestamp: string;
  status: number;
  punch: number;
  is_daily: boolean;
}

export interface AsistenciaResponse {
  success: boolean;
  data: Asistencia[];
  count: number;
}

export interface AsistenciaFiltros {
  fechaInicio?: string;
  fechaFin?: string;
  userId?: string;
  status?: number;
}

export const getAsistencias = async (filtros: AsistenciaFiltros = {}, page: number = 1, pageSize: number = 10) => {
  try {
    const params: any = {
      page,
      page_size: pageSize,
      ...(filtros.fechaInicio && { fecha_inicio: filtros.fechaInicio }),
      ...(filtros.fechaFin && { fecha_fin: filtros.fechaFin }),
      ...(filtros.userId && { user_id: filtros.userId }),
      ...(filtros.status !== undefined && { status: filtros.status })
    };

    const response = await axios.get<AsistenciaResponse>(`http://localhost:8000/api/asistencia/rango/`, { params });
    
    if (response.data.success) {
      return {
        data: response.data.data,
        total: response.data.count
      };
    } else {
      throw new Error('Error al obtener las asistencias');
    }
  } catch (error) {
    console.error('Error al obtener asistencias:', error);
    throw error;
  }
};