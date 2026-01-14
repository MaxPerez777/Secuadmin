"use client"

import { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginResponse } from '@/types/LoginResponse';
import { LoginCredentials } from '@/types/LoginCredentials';


type User = LoginResponse['user'] | null;

type AuthContextType = {
  user: User;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const validateSession = async (storedUser: string | null) => {

    const token = localStorage.getItem('token');

    if (!token) {
      console.log('No token found');
      return false;
    }

    try {
      const response = await fetch('/api/proxy?service=auth&path=auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Clear invalid token
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const userData = await response.json();

      // Get the stored user data
      const storedUserData = storedUser ? JSON.parse(storedUser) : null;

      // Update user data with the token and preserve id_empresa
      const updatedUser = {
        ...userData,
        token: token,
        // Use the stored id_empresa if it exists, otherwise use the one from the API
        idPersona: storedUserData?.idPersona || userData.idPersona,
        id_empresa: storedUserData?.id_empresa || userData.id_empresa || storedUserData?.user?.id_empresa,
        // Preserve es_super_admin from stored user data
        es_super_admin: storedUserData?.es_super_admin || userData.es_super_admin,
        // Preserve avatar from stored user data
        avatar: storedUserData?.avatar || userData.avatar
      };

      // Update user data in state and storage
      const userString = JSON.stringify(updatedUser);
      setUser(updatedUser);
      localStorage.setItem('user', userString);

      return true;
    } catch (error) {
      // Clear invalid data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      return false;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      // First try to load user from localStorage for quick display
      const storedUser = localStorage.getItem('user');

      // If we have a stored user, set it immediately for better UX
      if (storedUser) {
        try {
          const userParsed = JSON.parse(storedUser);
          setUser(userParsed);
        } catch (error) {
          localStorage.removeItem('user');
        }
      }

      // Then validate session with server
      try {
        const isValid = await validateSession(storedUser);

        if (!isValid && storedUser) {
          // If we had a stored user but validation failed, clear it
          localStorage.removeItem('user');
          setUser(null);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Set up periodic session validation
    const intervalId = setInterval(checkAuth, 5 * 60 * 1000); // Check every 5 minutes
    return () => clearInterval(intervalId);
  }, []);

  // Actualizar el localStorage cuando el usuario cambie
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async ({ email, password, recaptchaToken }: LoginCredentials): Promise<void> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const requestBody: any = { email, password };
      
      // Agregar recaptchaToken si está disponible
      if (recaptchaToken) {
        requestBody.recaptchaToken = recaptchaToken;
      }

      const response = await fetch(`/api/proxy?service=auth&path=auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        body: JSON.stringify(requestBody),
        credentials: 'include',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', response.status, errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          throw new Error(`Error en el servidor (${response.status})`);
        }
        throw new Error(errorData.message || 'Error en las credenciales');
      }

      const data = await response.json();
      
      // Verificar si la respuesta indica éxito
      if (data.success === false) {
        throw new Error(data.message || 'Error en las credenciales');
      }
      
      const token = data.token || data.access_token;
      const userData = data.user || data;

      if (!token) {
        console.error('Token no encontrado en la respuesta:', data);
        throw new Error('No se recibió token de autenticación');
      }

      if (!userData) {
        throw new Error('No se recibieron datos de usuario en la respuesta');
      }

      // Guardar todos los campos del usuario incluyendo es_super_admin
      const userWithCompany = {
        ...userData,
        token: token,
        // Use the company ID from the user data
        id_empresa: userData.id_empresa
      };

      console.log('Usuario guardado en login:', userWithCompany);

      const userString = JSON.stringify(userWithCompany);
      localStorage.setItem('user', userString);
      localStorage.setItem('token', token);
      setUser(userWithCompany);

      // Validate the session after successful login
      const isValid = await validateSession(userString);
      if (!isValid) {
        throw new Error('Error al validar la sesión después del inicio de sesión');
      }
    } catch (error) {
      setUser(null);
      // Si el error es un mensaje específico del servidor, lo mostramos tal cual
      if (error instanceof Error) {
        const errorMessage = error.message;
        
        if (errorMessage.includes('Contraseña incorrecta')) {
          // Mensaje genérico que cubre ambos casos por seguridad
          throw new Error('Correo electrónico o contraseña incorrectos. Por favor, verifica tus credenciales.');
        } else if (errorMessage.includes('Usuario no encontrado')) {
          // Por si en el futuro el backend cambia el mensaje
          throw new Error('Usuario no encontrado. Verifica tu correo electrónico.');
        } else {
          throw error;
        }
      }
      // Para otros errores, lanzamos un mensaje genérico
      throw new Error('Error al iniciar sesión. Por favor, verifica tus credenciales e inténtalo de nuevo.');
    }
  };

  const logout = async (): Promise<void> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

      // Get the token from localStorage or user object
      const token = localStorage.getItem('token') || user?.token;

      // Make the logout request with the token if available
      const response = await fetch(`/api/proxy?service=auth&path=auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // If we get a 401, it might mean the session is already expired, which is fine for logout
      if (!response.ok && response.status !== 401) {
        throw new Error(`Logout failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error during logout:', error);
      // Continue with cleanup even if the request fails
    } finally {
      // Clear user state
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');

      // Clear all cookies
      document.cookie.split(';').forEach(c => {
        document.cookie = c.trim().split('=')[0] + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      });

      // Redirect to login using Next.js router
      router.push('/login');
     
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
