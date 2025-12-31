// src/pages/_app.tsx
import type { AppProps } from 'next/app';
import '../app/globals.css';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { PermissionProvider } from '@/contexts/PermissionContext';
import { AlertProvider } from '@/contexts/AlertContext';
import { PermissionLayout } from '@/app/PermissionLayout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

// Componente que maneja la protección de rutas
function AppWithAuth({ Component, pageProps }: { Component: any; pageProps: any }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Esperar a que la autenticación termine de cargar
    if (authLoading) {
      return;
    }

    // Si no hay usuario y no estamos en login, redirigir a login
    if (!user && router.pathname !== '/login') {
      router.push('/login');
      return;
    }

    // Si hay usuario y estamos en login, redirigir al dashboard
    if (user && router.pathname === '/login') {
      router.push('/dashboard');
      return;
    }

    setIsInitialized(true);
  }, [user, authLoading, router.pathname]);

  // Mostrar loader mientras se inicializa
  if (authLoading || !isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#5561ad] mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, mostrar el componente (será redirigido a login)
  if (!user) {
    return <Component {...pageProps} />;
  }

  // Usuario autenticado, mostrar con layout de permisos
  return (
    <PermissionProvider userId={user.id}>
      <PermissionLayout>
        <Component {...pageProps} />
      </PermissionLayout>
    </PermissionProvider>
  );
}

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <AlertProvider>
        <AppWithAuth Component={Component} pageProps={pageProps} />
      </AlertProvider>
    </AuthProvider>
  );
}

export default MyApp;