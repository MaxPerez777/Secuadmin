import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { Distrito } from '../../../types/distritos';
import { getDistritos } from '../../../services/apiDistritos';
import { getUsuarios } from '../../../services/apiUsuarios';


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
  async getUsersStats() {
    try {
      // Obtener todos los usuarios
      const response = await getUsuarios(1, 1000); // Ajusta la paginación según necesites
      const usuarios = response.data;
      // Contar usuarios activos
      const usuariosActivos = usuarios.filter(usuario => 
        usuario.estaActivo && (!usuario.role || usuario.role === 'user')
      ).length;
      // Contar administradores activos
      const adminsActivos = usuarios.filter(usuario => 
        usuario.estaActivo && (usuario.role === 'admin' || usuario.role === 'superadmin' || usuario.esSuperAdmin)
      ).length;
      return {
        usuariosActivos,
        adminsActivos,
        total: usuariosActivos + adminsActivos
      };
    } catch (error) {
      console.error('Error al obtener estadísticas de usuarios:', error);
      // Retornar datos de ejemplo en caso de error
      return {
        usuariosActivos: 0,
        adminsActivos: 0,
        total: 0
      };
    }
  }
};


export default dashboardService;
