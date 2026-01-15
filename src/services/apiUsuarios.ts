import { Usuario } from "@/types/usuario";
import { PaginatedResponse } from "./apiPropiedades";
import { Persona } from "@/types/persona";
import { LoginCredentials } from "@/types/LoginCredentials";
import { LoginResponse } from "@/types/LoginResponse";


export async function getUsuarios(
    page: number = 1,
    perPage: number = 1000,
    search?: string
): Promise<PaginatedResponse<Usuario>> {
    try {
        let url = `/api/proxy?service=auth&path=usuarios&page=${page}&limit=${perPage}`;
        
        // Add search parameter if provided
        if (search && search.trim() !== '') {
            url += `&search=${encodeURIComponent(search.trim())}`;
        }

        const response = await fetch(url, {
            credentials: 'include',
        });
       
        if (!response.ok) {
            throw new Error(`Error al obtener usuarios: ${response.status}`);
        }

        const data = await response.json();

        return {
            data: data.data || [],
            meta: {
                total: data.meta?.total || 0,
                page: data.meta?.page || page,
                pages: data.meta?.pages || 1,
                limit: data.meta?.limit || perPage
            }
        };
    } catch (error) {
        console.error('Error en getUsuarios:', error);
        return {
            data: [],
            meta: {
                total: 0,
                page: page,
                pages: 1,
                limit: perPage
            }
        };
    }
}

export async function getUsuarioById(id: number): Promise<Usuario | null> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuarios/${id}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            // Si el error es 404 (no encontrado), retornar null
            if (response.status === 404) {
                return null;
            }
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Error al obtener el usuario: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error en getUsuarioById:', error);
        throw error;
    }
}

export async function createUsuario(usuarioData: Partial<Usuario>): Promise<Usuario> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuarios`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(usuarioData),
            credentials: 'include',
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al crear el usuario');
        }

        return data;
    } catch (error) {
        console.error('Error en createUsuario:', error);
        throw error;
    }
}

export async function updateUsuario(id: number, usuarioData: Partial<Usuario>): Promise<Usuario> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuarios/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(usuarioData),
            credentials: 'include',
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al actualizar el usuario');
        }

        return data;
    } catch (error) {
        console.error('Error en updateUsuario:', error);
        throw error;
    }
}

export async function deleteUsuario(id: number): Promise<void> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuarios/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Error al eliminar el usuario: ${response.status}`);
        }
    } catch (error) {
        console.error('Error en deleteUsuario:', error);
        throw error;
    }
}

export async function getUsuariosEmpresaByPersonaId(
    idPersona: number,
    includeInactive: boolean = false
): Promise<Usuario[]> {
    try {
        // Use correct endpoint for company users
        const response = await fetch(`/api/proxy?service=auth&path=usuario-empresa&page=1&limit=1000`, {
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error(`Error al obtener usuarios empresa: ${response.status}`);
        }

        const responseData = await response.json();
        const usuariosEmpresa = responseData.data || [];
        
        
        // Filter by persona ID and active status
        const filtered = usuariosEmpresa.filter((usuario: any) => {
            const matches = usuario.idPersona === idPersona && 
                          (includeInactive || usuario.estaActivo);
                 return matches;
        });
        
        return filtered;

    } catch (error) {
        console.error('Error en getUsuariosEmpresaByPersonaId:', error);
        throw error;
    }
}

export async function getUsuariosSistemaByPersonaId(
    idPersona: number,
    includeInactive: boolean = false
): Promise<Usuario[]> {
    try {
        // Fetch all system users
        const response = await fetch(`/api/proxy?service=auth&path=usuarios&page=1&limit=1000`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Error al obtener usuarios del sistema: ${response.status}`);
        }

        const responseData = await response.json();
        const usuariosSistema = responseData.data || [];
        
        
        // Filter by persona ID and active status
        const filtered = usuariosSistema.filter((usuario: Usuario) => {
            const matches = usuario.idPersona === idPersona && 
                          (includeInactive || usuario.estaActivo);
           
            return matches;
        });
        
        return filtered;

    } catch (error) {
        console.error('Error en getUsuariosSistemaByPersonaId:', error);
        throw error;
    }
}


export async function loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(`/api/proxy?service=auth&path=auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
        credentials: 'include',
      });
  
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error en el inicio de sesión');
      }
  
      const data = await response.json();
  
      // Store both token and user data
      if (data.access_token) {
        localStorage.setItem('token', data.access_token);
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      }
  
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
}

// Funciones para manejo de imágenes de usuarios
type UploadImageResponse = {
    ruta: string;
    nombre: string;
    tamanio: number;
    tipo: string;
    idImagen: number;
    fechaCreacion: string;
    fechaActualizacion: string;
};

export const uploadImage = async (file: File): Promise<UploadImageResponse> => {
    try {
        const formData = new FormData();
        formData.append('file', file);

        console.log('Enviando imagen de usuario al servidor...');

        const res = await fetch(`/api/proxy?service=archivos&path=imagenes/upload`, {
            method: 'POST',
            body: formData,
            credentials: 'include',
            headers: {
                'Accept': 'application/json',
            },
        });
        
        console.log('Respuesta del servidor:', res);
        
        if (!res.ok) {
            const errorText = await res.text();
            console.error('Error en la respuesta:', errorText);
            throw new Error(`Error ${res.status}: ${errorText || 'Error al subir la imagen'}`);
        }

        let result;
        try {
            result = await res.json();
            console.log('Respuesta del servidor (JSON):', result);
        } catch (jsonError) {
            console.error('Error al parsear la respuesta JSON:', jsonError);
            throw new Error('La respuesta del servidor no es un JSON válido');
        }

        if (!result || typeof result !== 'object') {
            console.error('Estructura de respuesta inesperada:', result);
            throw new Error('La respuesta del servidor no tiene el formato esperado');
        }

        if (result.error) {
            throw new Error(result.message || 'Error al subir la imagen');
        }

        const responseData = result.data || result;
        console.log('Datos de la imagen subida:', responseData);

        let rutaImagen = null;
        let idImagen = 0;

        if (responseData.ruta) {
            rutaImagen = responseData.ruta;
        } else if (responseData.url) {
            rutaImagen = responseData.url;
        } else if (responseData.path) {
            rutaImagen = responseData.path;
        } else if (responseData.data?.ruta) {
            rutaImagen = responseData.data.ruta;
        } else if (responseData.data?.url) {
            rutaImagen = responseData.data.url;
        } else if (responseData.data?.path) {
            rutaImagen = responseData.data.path;
        }

        if (responseData.idImagen) {
            idImagen = responseData.idImagen;
        } else if (responseData.id) {
            idImagen = responseData.id;
        } else if (responseData.data?.idImagen) {
            idImagen = responseData.data.idImagen;
        } else if (responseData.data?.id) {
            idImagen = responseData.data.id;
        }

        if (!rutaImagen) {
            console.error('No se pudo encontrar la ruta de la imagen en la respuesta:', responseData);
            throw new Error('La respuesta no contiene la ruta de la imagen');
        }

        return {
            ruta: rutaImagen,
            nombre: file.name,
            tamanio: file.size,
            tipo: file.type,
            idImagen: idImagen,
            fechaCreacion: responseData.fechaCreacion || new Date().toISOString(),
            fechaActualizacion: responseData.fechaActualizacion || new Date().toISOString()
        };

    } catch (error) {
        console.error('Error en uploadImage:', error);
        throw error instanceof Error ? error : new Error('Error desconocido al subir la imagen');
    }
};

export async function updateImage(id: number, file: File): Promise<UploadImageResponse> {
    const formData = new FormData();
    formData.append("file", file);

    try {
        const res = await fetch(`/api/proxy?service=archivos&path=imagenes/${id}`, {
            method: "PATCH",
            body: formData,
            credentials: 'include',
        });

        const result = await res.json();
        console.log("Respuesta del backend al actualizar imagen de usuario:", result);

        if (!res.ok || !result?.data?.ruta) {
            throw new Error("La respuesta no contiene la ruta de la imagen");
        }

        return result.data;
    } catch (error) {
        console.error("Error en updateImage:", error);
        throw error;
    }
}

export async function deleteImage(id: number): Promise<void> {
    const response = await fetch(`/api/proxy?service=archivos&path=imagenes/${id}`, {
        method: 'DELETE',
        credentials: 'include',
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Imagen no encontrada');
        } else {
            const text = await response.text();
            throw new Error(`Error al eliminar la imagen: ${text}`);
        }
    }

    console.log(`Imagen con ID ${id} eliminada exitosamente.`);
}

export async function searchImage(urlImage: string): Promise<UploadImageResponse | null> {
    try {
        console.log(`Buscando imagen con URL: ${urlImage}`);
        
        let currentPage = 1;
        let totalPages = 1;
        const limit = 100;

        do {
            const url = `/api/proxy?service=archivos&path=imagenes&page=${currentPage}&limit=${limit}`;
            
            const response = await fetch(url, {
                method: 'GET',
                credentials: 'include',
            });

            if (!response.ok) {
                console.error(`Error al buscar imágenes en la página ${currentPage}:`, response.status);
                return null;
            }

            const data = await response.json();

            if (currentPage === 1 && data.meta?.pages) {
                totalPages = data.meta.pages;
            }

            if (data.data && Array.isArray(data.data)) {
                const imagen = data.data.find((img: any) => {
                    if (!img.ruta) return false;
                    const urlNormalizada = urlImage.replace(/^https?:\/\//, '').replace(/^localhost/, '');
                    const rutaNormalizada = img.ruta.replace(/^https?:\/\//, '').replace(/^localhost/, '');
                    return rutaNormalizada.includes(urlNormalizada) || urlNormalizada.includes(rutaNormalizada);
                });

                if (imagen) {
                    return imagen;
                }
            }

            currentPage++;
        } while (currentPage <= totalPages);

        return null;
    } catch (error) {
        console.error('Error en searchImage:', error);
        throw error;
    }
}

export async function validateCurrentPassword(userId: number, currentPassword: string): Promise<boolean> {
    try {
        const url = `/api/proxy?service=auth&path=auth/validate-password`;
        console.log(' Llamando a validatePassword con URL:', url);
        console.log(' Body:', { currentPassword });
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ currentPassword }),
            credentials: 'include',
        });

        console.log(' Response status:', response.status);
        console.log(' Response ok:', response.ok);

        if (!response.ok) {
            return false;
        }

        const data = await response.json();
        console.log(' Response data:', data);
        return data.isValid === true;
    } catch (error) {
        console.error('Error en validateCurrentPassword:', error);
        return false;
    }
}