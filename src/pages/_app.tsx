// src/pages/_app.tsx
import type { AppProps } from 'next/app';
import '../app/globals.css';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { PermissionProvider } from '@/contexts/PermissionContext';
import { AlertProvider } from '@/contexts/AlertContext';

// Componente que usa el hook useAuth
function AppWithPermissions({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return (
    <PermissionProvider userId={user?.id}>
      {children}
    </PermissionProvider>
  );
}

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <AlertProvider>
        <AppWithPermissions>
          <Component {...pageProps} />
        </AppWithPermissions>
      </AlertProvider>
    </AuthProvider>
  );
}

export default MyApp;