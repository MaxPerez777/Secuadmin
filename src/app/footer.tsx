export default function Footer() {

    return (
        <footer className="bg-[#111827] border-t border-gray-200 mt-3">
            <div className="max-w-7xl mx-auto py-6 px-4 sm:px-7 lg:px-6">
                <div className="w-full flex flex-col md:flex-row">
                    <div className="w-full md:w-4/5 pr-5">
                        <p className="text-sm text-white">
                            Copyright © 2025 Área de Innovación Tecnológica. Todos los derechos reservados.
                            Desarrollado por <span className="color-orange">Code Andes Solutions SAC Themes.</span>
                        </p>
                    </div>
                    <div className="w-full md:w-1/5 flex justify-end items-center mt-4 md:mt-0">
                        <span className="text-sm text-white">
                            Versión 1.0.0
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}