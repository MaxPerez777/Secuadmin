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

        // Obtener permisos del usuario
        const permisosResponse = await getUsuarioOpciones(user.id);
        
        // Mapear permisos por módulo de forma simplificada
        const modulePermissions: ModulePermission = {};

        permisosResponse.data?.forEach((permiso: any) => {
          const opcionId = permiso.idEmpresaModuloOpcion;
          
          // Mapeo directo basado en IDs conocidos
          let moduleName = '';
          
          // Mapeo de opciones a módulos (basado en IDs conocidos)
          if (opcionId >= 35 && opcionId <= 40) {
            moduleName = 'Empresas';
          } else if (opcionId >= 41 && opcionId <= 45) {
            moduleName = 'Usuarios';
          } else if (opcionId >= 46 && opcionId <= 50) {
            moduleName = 'Sistemas';
          } else if (opcionId >= 51 && opcionId <= 55) {
            moduleName = 'Módulos';
          } else if (opcionId >= 56 && opcionId <= 60) {
            moduleName = 'Opciones';
          } else if (opcionId >= 61 && opcionId <= 65) {
            moduleName = 'Configuraciones';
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
  }, [user?.id, user?.es_super_admin]); // Solo depende del ID y si es superadmin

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
