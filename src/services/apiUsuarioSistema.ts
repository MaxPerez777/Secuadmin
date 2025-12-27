import { usuarioSistema } from "@/types/usuarioSistema";
import { PaginatedResponse } from "./apiPropiedades";

export async function getUsuarioSistemas(
    page: number = 1,
    perPage: number = 10,
    search?: string
): Promise<PaginatedResponse<usuarioSistema>> {
    try {
        let url = `/api/proxy?service=auth&path=usuario-sistemas&page=${page}&limit=${perPage}`;
        
        // Add search parameter if provided
        if (search && search.trim() !== '') {
            url += `&search=${encodeURIComponent(search.trim())}`;
        }

        const response = await fetch(url, {
            credentials: 'include',
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching usuario sistemas:', error);
        throw error;
    }
}

export async function getSistemasByUsuario(idUsuario: number): Promise<number[]> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuario-sistemas/${idUsuario}/sistemas`, {
            credentials: 'include',
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching sistemas by usuario:', error);
        throw error;
    }
}

export async function createUsuarioSistema(usuarioSistema: Omit<usuarioSistema, 'creadoEn'>): Promise<usuarioSistema> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuario-sistemas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(usuarioSistema),
            credentials: 'include',
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error creating usuario sistema:', error);
        throw error;
    }
}

export async function updateUsuarioSistema(
    idUsuario: number, 
    idSistema: number, 
    updates: Partial<usuarioSistema>
): Promise<usuarioSistema> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuario-sistemas/${idUsuario}/${idSistema}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates),
            credentials: 'include',
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error updating usuario sistema:', error);
        throw error;
    }
}

export async function deleteUsuarioSistema(idUsuario: number, idSistema: number): Promise<void> {
    try {
        const response = await fetch(`/api/proxy?service=auth&path=usuario-sistemas/${idUsuario}/${idSistema}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        console.error('Error deleting usuario sistema:', error);
        throw error;
    }
}