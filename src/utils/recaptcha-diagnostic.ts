// Herramienta de diagnóstico para reCAPTCHA
// Guarda como: src/utils/recaptcha-diagnostic.ts

export const diagnosticarReCAPTCHA = () => {
  console.log('🔍 DIAGNÓSTICO reCAPTCHA v3');
  
  // Verificar variables de entorno
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  console.log('🔑 Site Key:', siteKey ? `${siteKey.substring(0, 10)}...` : 'NO DEFINIDA');
  
  // Verificar si estamos en el dominio correcto
  const currentDomain = window.location.hostname;
  console.log('🌐 Dominio actual:', currentDomain);
  
  // Verificar si el script de reCAPTCHA está cargado
  const recaptchaScript = document.querySelector('script[src*="recaptcha"]');
  console.log('📜 Script reCAPTCHA cargado:', !!recaptchaScript);
  
  // Verificar si grecaptcha está disponible globalmente
  console.log('🌍 grecaptcha disponible:', !!(window as any).grecaptcha);
  
  // Verificar si estamos en modo desarrollo
  console.log('🛠️ Modo desarrollo:', process.env.NODE_ENV === 'development');
  
  return {
    siteKey: !!siteKey,
    domain: currentDomain,
    scriptLoaded: !!recaptchaScript,
    grecaptchaAvailable: !!(window as any).grecaptcha,
    isDevelopment: process.env.NODE_ENV === 'development'
  };
};

// Para usar en el componente:
// import { diagnosticarReCAPTCHA } from '@/utils/recaptcha-diagnostic';
// useEffect(() => {
//   diagnosticarReCAPTCHA();
// }, []);
