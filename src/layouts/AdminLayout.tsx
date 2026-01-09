import Navbar from "@/app/navbar"
import Footer from "@/app/footer"
import { AlertProvider } from "@/contexts/AlertContext"
import { CompanyProvider } from "@/contexts/CompanyContext"
import { PermissionProvider } from "@/contexts/PermissionContext"
import { Toaster } from "sonner"
import { getEmpresas } from "@/services/apiEmpresa"
import { getDetallesByUsuarioId, getDetallesByUsuarioEmpresaId } from "@/services/apiDetalleUsuario"
import { useState, useCallback, useEffect } from "react"
import { useCompany } from "@/contexts/CompanyContext";
import { usePathname } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext";
import { Empresa } from "@/types/empresas";

interface AdminLayoutProps {
  children: React.ReactNode
  moduleName: string
}

function AdminLayoutContent({ children, moduleName }: AdminLayoutProps) {
  const { selectedCompany, setSelectedCompany } = useCompany();
  const { user } = useAuth();
  const [empresas, setEmpresas] = useState<{ value: string; label: string }[]>([]);
  const [empresasData, setEmpresasData] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [userId, setUserId] = useState<number | null>(null);
  const [userIdLoading, setUserIdLoading] = useState<boolean>(true);
  const pathname = usePathname() || '';
  const isUserPage = pathname?.startsWith('/usuario') || false;
  const isPermissionPage = pathname?.startsWith('/permisos') || false;
  const isPersonaPage = pathname?.startsWith('/persona') || false;

  // Usar datos de persona del usuario directamente (sin cargar externos)
  const userData = user ? {
    id: user.id,
    idPersona: user.idPersona,
    nombre: user.persona?.nombre || user.nombre || '',
    apellidoPaterno: user.persona?.apellido_paterno || user.apellidoPaterno || '',
    apellidoMaterno: user.persona?.apellido_materno || user.apellidoMaterno || '',
    username: user.username,
    email: user.email,
    telefonoPrincipal: user.persona?.telefono_principal || user.telefono || '',
    telefonoSecundario: user.persona?.telefono_secundario || '',
    direccion: user.persona?.direccion || '',
    numeroDocumento: user.persona?.numero_documento || '',
    genero: user.persona?.id_tipo_genero?.toString() || '',
    fechaNacimiento: user.persona?.fecha_nacimiento || '',
    tipo_usuario: user.tipo_usuario,
    avatar: "/avatars/shadcn.jpg",
    type: user.tipo_usuario === 'company' ? 'company' as const : 'system' as const,
    // Incluir id_empresa para usuarios de compañía
    ...(user.tipo_usuario === 'company' && user.id_empresa ? { 
      idEmpresa: user.id_empresa,
      id_empresa: user.id_empresa
    } : {})
  } as any : null;

  // Cargar el userId del detalle de usuario
  useEffect(() => {
    const fetchUserId = async () => {
      if (!user) {
        setUserIdLoading(false);
        return;
      }

      try {
        setUserIdLoading(true);
        
        if (user.tipo_usuario === 'regular') {
          const detalles = await getDetallesByUsuarioId(user.id);
          const detalleActivo = detalles.find(d => d.estado);
          if (detalleActivo) {
            setUserId(detalleActivo.id);
          }
        } else if (user.tipo_usuario === 'company') {
          const detalles = await getDetallesByUsuarioEmpresaId(user.id);
          const detalleActivo = detalles.find(d => d.estado);
          if (detalleActivo) {
            setUserId(detalleActivo.id);
          }
        }
      } catch (error) {
        console.error('Error cargando userId:', error);
      } finally {
        setUserIdLoading(false);
      }
    };

    fetchUserId();
  }, [user]);

  const loadEmpresas = useCallback(async () => {
    try {
      setLoading(true)
      const response = await getEmpresas(1, 1000)
      let empresasData = response.data || [];

      // Filter for active companies
      empresasData = empresasData.filter((empresa: Empresa) => empresa.esActiva);

      if (!user) {
        return;
      }
      // Handle company filtering based on user type
      if (user.tipo_usuario === 'company' && user.id_empresa) {
        // For company users, only show their company
        const userCompanyId = user.id_empresa;

        const filteredEmpresas = empresasData.filter((empresa: Empresa) => {
          const empresaId = empresa.idEmpresa;
          return empresaId === userCompanyId;
        });

        // Auto-select the company for company users
        if (filteredEmpresas.length > 0 && !selectedCompany) {
          setSelectedCompany(filteredEmpresas[0]);
        }

        // Update the empresasData with filtered results
        empresasData = filteredEmpresas;
      } else if (user.tipo_usuario === 'regular' && empresasData.length > 0 && !selectedCompany) {
        // For regular users, auto-select the first company
        setSelectedCompany(empresasData[0]);
      }

      setEmpresasData(empresasData);

      const formattedEmpresas = empresasData.map((empresa: Empresa) => ({
        value: empresa.idEmpresa.toString(),
        label: empresa.razonSocial || `Empresa ${empresa.idEmpresa}`
      }))

      setEmpresas(formattedEmpresas);

      // Auto-select the company if there's only one
      if (empresasData.length === 1 && !selectedCompany) {
        setSelectedCompany(empresasData[0]);
      } else if (selectedCompany) {
        // Make sure the selected company still exists in the filtered list
        const companyStillExists = empresasData.some(
          e => e.idEmpresa === selectedCompany.idEmpresa
        );
        if (!companyStillExists && empresasData.length > 0) {
          setSelectedCompany(empresasData[0]);
        }
      }
    } catch (error) {
      // Error silencioso - el contexto ya maneja los errores
    } finally {
      setLoading(false)
    }
  }, [selectedCompany, setSelectedCompany, user])

  useEffect(() => {
    loadEmpresas()
  }, [loadEmpresas])

  const handleEmpresaChange = (value: string) => {
    const selected = empresas.find(e => e.value === value);
    if (selected) {
      // Buscar la empresa completa en los datos originales
      const empresaCompleta = empresasData?.find(e => e.idEmpresa.toString() === value);
      if (empresaCompleta) {
        setSelectedCompany(empresaCompleta);
      } else {
        console.warn(`No se encontró la empresa con id ${value}`);
      }
    }
  }
  
  return (
    <>
      <header className="flex items-center gap-4 p-4 border-b h-16">
        
      </header>
      <div className="flex flex-1 flex-col gap-4 p-2 md:p-7">
        {children}
      </div>
    </>
  );
}

function AdminLayoutWithProviders({ children, moduleName, userId }: AdminLayoutProps & { userId: number | null }) {
  return (
    <CompanyProvider>
      <AlertProvider>
        <PermissionProvider userId={userId ?? undefined}>
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />
            <main className="flex flex-1 flex-col gap-3 p-3 md:p-17 bg-white">
              <AdminLayoutContent moduleName={moduleName}>
                {children}
              </AdminLayoutContent>
            </main>
            <Footer />
          </div>
          <Toaster position="bottom-center" richColors />
        </PermissionProvider>
      </AlertProvider>
    </CompanyProvider>
  );
}

export default function AdminLayout({ children, moduleName }: AdminLayoutProps) {
  const { user } = useAuth();
  const [userIdLoading, setUserIdLoading] = useState<boolean>(true);
  const [userId, setUserId] = useState<number | null>(null);

  // Cargar el userId del detalle de usuario
  useEffect(() => {
    const fetchUserId = async () => {
      if (!user) {
        setUserIdLoading(false);
        return;
      }

      try {
        setUserIdLoading(true);
        
        if (user.tipo_usuario === 'regular') {
          const detalles = await getDetallesByUsuarioId(user.id);
          const detalleActivo = detalles.find(d => d.estado);
          if (detalleActivo) {
            setUserId(detalleActivo.id);
          }
        } else if (user.tipo_usuario === 'company') {
          const detalles = await getDetallesByUsuarioEmpresaId(user.id);
          const detalleActivo = detalles.find(d => d.estado);
          if (detalleActivo) {
            setUserId(detalleActivo.id);
          }
        }
      } catch (error) {
        console.error('Error cargando userId:', error);
      } finally {
        setUserIdLoading(false);
      }
    };

    fetchUserId();
  }, [user]);

  // Mostrar loader mientras se carga el userId
  if (userIdLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return <AdminLayoutWithProviders moduleName={moduleName} userId={userId}>{children}</AdminLayoutWithProviders>;
}
