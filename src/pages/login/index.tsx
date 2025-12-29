import Formulario from './components/formulario';
import Image from 'next/image';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import PublicLayout from '@/layouts/PublicLayout';

export default function Login() {
  return (
    <div className="min-h-screen bg-[#ffffff] flex flex-col">
      <div className="flex flex-col md:flex-row flex-1">
        <div className="w-full md:w-2/5 flex flex-col items-center p-4 h-screen">
          <div className="w-full max-w-md flex-1 flex flex-col justify-center">
            <Formulario />
          </div>
          <div className="pb-4">
            <div className="mx-auto w-64 h-60 relative">
              <Image
                src="/logov6.png"
                alt="Logo"
                width={1500}
                height={1500}
                className="w-full h-full object-contain"
                priority
              />
            </div>
          </div>
        </div>

        <div
          className="hidden md:flex md:w-3/5 h-screen"
          style={{
            backgroundImage: "url('/ejecutiva.jpeg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundColor: '#f3f4f6' // Color de fondo por si la imagen no carga
          }}
        ></div>
      </div>
    </div>
  );
}