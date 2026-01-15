// src/pages/login/components/formulario.tsx
'use client';

import { useState, useCallback } from 'react';
import { Mail, KeyRound, Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { getUsuarioById } from '@/services/apiUsuarios';
import { Usuario } from '@/types/usuarios';

export default function Formulario() {
  const [correoElectronico, setCorreoElectronico] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { executeRecaptcha } = useGoogleReCaptcha();

  // Handle reCAPTCHA token generation
  const handleReCaptchaVerify = useCallback(async () => {
    console.log('🔍 Verificando reCAPTCHA...');
    console.log('🔍 executeRecaptcha disponible:', !!executeRecaptcha);
    
    if (!executeRecaptcha) {
      console.warn('⚠️ reCAPTCHA not available yet');
      return null;
    }

    try {
      console.log('🔍 Ejecutando reCAPTCHA...');
      const token = await executeRecaptcha('login');
      console.log('✅ Token reCAPTCHA generado:', token ? 'SÍ' : 'NO');
      console.log('🔍 Longitud del token:', token ? token.length : 0);
      if (token) {
        console.log('🔍 Primeros 20 caracteres del token:', token.substring(0, 20) + '...');
      }
      return token;
    } catch (error) {
      console.error('❌ Error en reCAPTCHA:', error);
      return null;
    }
  }, [executeRecaptcha]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Validar campos
      if (!correoElectronico.trim() || !password.trim()) {
        setError('Por favor ingrese correo electrónico y contraseña');
        return;
      }

      // Generar token reCAPTCHA
      const captchaToken = await handleReCaptchaVerify();
      
      if (!captchaToken) {
        throw new Error('No se pudo cargar reCAPTCHA. Por favor, recarga la página.');
      }

      await login({ 
        email: correoElectronico.trim(),  
        password: password.trim(),
        recaptchaToken: captchaToken
      });
      
      // Redirigir al dashboard después del login exitoso
      router.push('/');
    } catch (err) {
      // Capturar el error y mostrar solo el mensaje amigable
      const errorMessage = err instanceof Error ? err.message : 'Error al iniciar sesión';
      setError(errorMessage);
      // No mostrar error en consola para producción
      if (process.env.NODE_ENV === 'development') {
        console.log('Error de login:', errorMessage);
      }
      // Prevenir que el error se propague a Next.js
      return;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center pb-3">
          <h2 className="mt-6 text-3xl font-extrabold color-blue">
            SecuAdmin
          </h2>

        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
            <div className="flex">
              <div className="flex shrink-0">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="correoElectronico" className="block text-sm font-bold color-blue mb-2">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 color-blue" />
                </div>
                <input
                  id="correoElectronico"
                  name="correoElectronico"
                  type="email"
                  autoComplete="username"
                  required
                  value={correoElectronico}
                  onChange={(e) => setCorreoElectronico(e.target.value)}
                  className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="example@gmail.com"
                />
              </div>
            </div>


            <div>
              <label htmlFor="password" className="block text-sm font-bold color-blue mb-2">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 color-blue" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none relative block w-full pl-10 pr-10 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Contraseña"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 color-blue hover:text-gray-600 cursor-pointer" />
                  ) : (
                    <Eye className="h-5 w-5 color-blue hover:text-gray-600 cursor-pointer" />
                  )}
                </button>
              </div>
            </div>

          </div>



          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-bold rounded-md text-white bg-blue focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
            >
              {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 color-orange focus:ring-orange-300 border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Recordarme
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="color-blue hover:text-[#5c8acd] font-bold">
                ¿Has olvidado tu contraseña?
              </a>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}