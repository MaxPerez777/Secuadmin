'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getUsuarioOpciones } from '@/services/apiUsuarioOpciones';

interface Permission {
  puedeVer: boolean;
  puedeCrear: boolean;
  puedeEditar: boolean;
  puedeEliminar: boolean;
}

interface ModulePermission {
  [moduleName: string]: Permission[];
}

export function usePermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<ModulePermission>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPermissions = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      // Si es superadmin, no necesitamos cargar permisos específicos
      if (user.es_super_admin) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Obtener el detalle del usuario actual
        const { getDetallesUsuario } = await import('@/services/apiDetalleUsuario');
        const detallesResponse = await getDetallesUsuario();
        const detalleUsuario = detallesResponse.data?.find(d => 
          d.idUsuario === user.id && d.estado === true
        );

        if (!detalleUsuario?.id) {
          console.error('No se encontró detalle activo del usuario');
          setLoading(false);
          return;
        }

        // Obtener permisos del usuario usando el id del detalle (no el id del usuario)
        const permisosResponse = await getUsuarioOpciones(detalleUsuario.id);
        
        // Obtener las opciones con información de módulos usando el endpoint existente
        const opcionesResponse = await fetch('/api/proxy?service=config&path=empresa-modulo-opcion&limit=1000', {
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
          },
        });
        
        if (!opcionesResponse.ok) {
          console.error('Error obteniendo opciones:', opcionesResponse.status);
          setLoading(false);
          return;
        }
        
        const opcionesData = await opcionesResponse.json();
        
        console.log('🔍 Respuesta completa de opciones:', opcionesData);
        console.log('🔍 Estructura de opcionesData.data:', opcionesData.data);
        
        // Crear mapa de idEmpresaModuloOpcion -> nombreModulo
        const opcionToModuloMap = new Map<number, string>();
        
        opcionesData.data?.forEach((opcion: any) => {
          console.log('🔍 Estructura de una opción:', opcion);
          console.log('🔍 ¿Tiene empresaSistemaModulo?', !!opcion.empresaSistemaModulo);
          console.log('🔍 ¿Tiene modulo?', !!opcion.empresaSistemaModulo?.modulo);
          console.log('🔍 Nombre del modulo:', opcion.empresaSistemaModulo?.modulo?.nombre);
          
          if (opcion.empresaSistemaModulo?.modulo?.nombre) {
            opcionToModuloMap.set(opcion.idEmpresaModuloOpcion, opcion.empresaSistemaModulo.modulo.nombre);
          }
        });
        
        // Mapear permisos por módulo usando la información de la API
        const modulePermissions: ModulePermission = {};

        permisosResponse.data?.forEach((permiso: any) => {
          const opcionId = permiso.idEmpresaModuloOpcion;
          
          // Obtener nombre del módulo desde el mapa
          const moduleName = opcionToModuloMap.get(opcionId);
          
          if (!moduleName) {
            console.warn(`No se encontró módulo para idEmpresaModuloOpcion: ${opcionId}`);
            console.log('Opciones disponibles:', Array.from(opcionToModuloMap.keys()));
            console.log('Permisos del usuario:', permisosResponse.data?.map((p: any) => p.idEmpresaModuloOpcion));
            return;
          }

          if (moduleName && permiso.puedeVer) {
            if (!modulePermissions[moduleName]) {
              modulePermissions[moduleName] = [];
            }

            modulePermissions[moduleName].push({
              puedeVer: Boolean(permiso.puedeVer),
              puedeCrear: Boolean(permiso.puedeCrear),
              puedeEditar: Boolean(permiso.puedeEditar),
              puedeEliminar: Boolean(permiso.puedeEliminar),
            });
          }
        });

        setPermissions(modulePermissions);
      } catch (err) {
        console.error('Error loading permissions:', err);
        setError('Error al cargar permisos');
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, [user?.id, user?.es_super_admin]);

  const hasPermission = useCallback((moduleName: string, permissionType: keyof Permission = 'puedeVer'): boolean => {
    if (!user) return false;
    if (user.es_super_admin) return true;
    
    const modulePerms = permissions[moduleName];
    if (!modulePerms || modulePerms.length === 0) return false;
    
    return modulePerms.some(perm => perm[permissionType]);
  }, [user, permissions]);

  const canAccessModule = useCallback((moduleName: string): boolean => {
    return hasPermission(moduleName, 'puedeVer');
  }, [hasPermission]);

  return {
    permissions,
    loading,
    error,
    hasPermission,
    canAccessModule,
    isSuperAdmin: user?.es_super_admin || false
  };
}
