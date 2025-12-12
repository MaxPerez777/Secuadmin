import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { Distrito } from '../../../types/distritos';
import { getDistritos } from '../../../services/apiDistritos';

// Configuración base de axios
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token de autenticación si existe
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Tipos para las respuestas de la API
interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

// Servicios para el dashboard
export const dashboardService = {
  // Obtener datos de ubicación
  async getUbicaciones(): Promise<Distrito[]> {
    try {
      const distritos = await getDistritos();
      return distritos;
    } catch (error) {
      console.error('Error al obtener datos de ubicación:', error);
      // Datos de prueba en caso de error
      return [
        { idDistrito: 1, idProvincia: 1, nombre: "Huancayo" },
        { idDistrito: 2, idProvincia: 1, nombre: "Jauja" },
        { idDistrito: 3, idProvincia: 1, nombre: "Chupaca" }
      ];
    }
  },

  // Obtener estadísticas generales
  async getEstadisticas() {
    try {
      // Agrega aquí la lógica para obtener estadísticas
      return {};
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  },
};

export default dashboardService;