import { EmpresaModuloOpcion } from '@/types/empresaModuloOpcion';
import { OpcionConModulo } from './apiOpcionesPorModulo';
import { getOpcionById, PaginatedResponse } from './apiOpciones';
import { getModulos } from './apiModulos';

// Interfaz para el formato que devuelve la API
interface OpcionAPI {
  id_opcion: number;
  nombre: string;
  descripcion: string;
  icono: string | null;
  es_activo: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Obtiene todas las opciones de un sistema específico
 * @param idSistema - ID del sistema
 * @returns Array de opciones del sistema con información del módulo
 */
export async function getOpcionesPorSistema(idSistema: number): Promise<OpcionConModulo[]> {
    try {
        // Obtener todas las relaciones empresa-módulo-opción
        const response = await fetch(`/api/proxy?service=config&path=empresa-modulo-opcion&limit=1000`, {
            credentials: 'include',
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`Error al obtener opciones del sistema: ${response.status}`);
        }

        const data: PaginatedResponse<EmpresaModuloOpcion> = await response.json();
        
        // Primero necesitamos obtener los módulos del sistema
        const modulosResponse = await fetch(`/api/proxy?service=config&path=empresa-sistema-modulo&limit=1000`, {
            credentials: 'include',
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!modulosResponse.ok) {
            throw new Error(`Error al obtener módulos del sistema: ${modulosResponse.status}`);
        }

        const modulosData = await modulosResponse.json();
        
        const modulosDelSistema = modulosData.data?.filter(
            (rel: any) => rel.idSistema === idSistema
        ) || [];

        // Obtener los datos de la tabla modulos para tener el campo orden
        const modulosResponse2 = await fetch(`/api/proxy?service=config&path=modulos&limit=1000`, {
            credentials: 'include',
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!modulosResponse2.ok) {
            throw new Error(`Error al obtener módulos: ${modulosResponse2.status}`);
        }

        const modulosData2 = await modulosResponse2.json();
        
        // Crear un Map para búsqueda más rápida
        const modulosMap = new Map(
            modulosData2.data?.map((m: any) => [m.modulos_id, m]) || []
        );

        const idsModulosDelSistema = modulosDelSistema.map((m: any) => m.idEmpresaSistemaModulo);
        
        // Filtrar las opciones que pertenecen a los módulos del sistema
        const opcionesFiltradas = data.data?.filter(
            (opcion: EmpresaModuloOpcion) => idsModulosDelSistema.includes(opcion.idEmpresaSistemaModulo)
        ) || [];

        // Obtener detalles de cada opción en paralelo
        const opcionesConDetalles = await Promise.allSettled(
            opcionesFiltradas.map(async (opcion: EmpresaModuloOpcion) => {
                try {
                    // Obtener el módulo real para esta opción
                    const modulo = modulosDelSistema.find(
                        (m: any) => m.idEmpresaSistemaModulo === opcion.idEmpresaSistemaModulo
                    );
                    
                    const detalles = await getOpcionById(opcion.idOpcion) as unknown as OpcionAPI;
                    return {
                        idOpcion: detalles.id_opcion,
                        nombre: detalles.nombre,
                        descripcion: detalles.descripcion,
                        icono: detalles.icono || '',
                        esActivo: detalles.es_activo,
                        idEmpresaSistemaModulo: opcion.idEmpresaSistemaModulo,
                        nombreAlias: opcion.nombreAlias,
                        ruta: opcion.ruta,
                        idModulo: modulo?.idModulo || opcion.idEmpresaSistemaModulo, // Usar el idModulo real
                    } as OpcionConModulo;
                } catch (error) {
                    console.warn(`Error al obtener detalles de la opción ${opcion.idOpcion}:`, error);
                    return null;
                }
            })
        );

        // Filtrar los resultados nulos y devolver solo las opciones exitosas
        const opcionesSinOrdenar = opcionesConDetalles
            .filter((result: any) => result.status === 'fulfilled' && result.value !== null)
            .map((result: any) => result.value);
        
        const opcionesOrdenadas = opcionesSinOrdenar
            .sort((a: OpcionConModulo, b: OpcionConModulo) => {
                // Obtener el módulo correspondiente para cada opción
                const moduloA = modulosDelSistema.find((m: any) => m.idEmpresaSistemaModulo === a.idEmpresaSistemaModulo);
                const moduloB = modulosDelSistema.find((m: any) => m.idEmpresaSistemaModulo === b.idEmpresaSistemaModulo);
                
                // Obtener el campo orden desde el Map (más rápido que .find())
                const moduloInfoA = modulosMap.get(moduloA?.idModulo) as any;
                const moduloInfoB = modulosMap.get(moduloB?.idModulo) as any;
                
                // Ordenar según el campo 'orden' del módulo
                const ordenA = moduloInfoA?.orden || 999;
                const ordenB = moduloInfoB?.orden || 999;
                
                return ordenA - ordenB;
            });

        return opcionesOrdenadas;

    } catch (error) {
        console.error('Error al obtener opciones del sistema:', error);
        return [];
    }
}

/**
 * Agrupa las opciones por módulo
 * @param opciones - Array de opciones del sistema
 * @returns Map con clave idModulo y valor array de opciones
 */
export function agruparOpcionesPorModulo(opciones: OpcionConModulo[]): Map<number, OpcionConModulo[]> {
    const opcionesPorModulo = new Map<number, OpcionConModulo[]>();
    
    opciones.forEach(opcion => {
        const idModulo = opcion.idModulo;
        
        if (!opcionesPorModulo.has(idModulo)) {
            opcionesPorModulo.set(idModulo, []);
        }
        
        opcionesPorModulo.get(idModulo)!.push(opcion);
    });
    
    return opcionesPorModulo;
}
