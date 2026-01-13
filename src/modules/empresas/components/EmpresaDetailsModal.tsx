"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import { X, MapPin, Phone, Mail, Building2, FileText, CheckCircle2, XCircle } from "lucide-react";

interface EmpresaDetailsModalProps {
  empresa: {
    idEmpresa: number;
    razonSocial: string;
    ruc: string;
    direccion: string;
    telefono: string;
    correo: string;
    logoUrl: string;
    esActiva: boolean;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EmpresaDetailsModal({ empresa, isOpen, onClose }: EmpresaDetailsModalProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  // Resetear estados cuando cambia la empresa
  useEffect(() => {
    if (empresa) {
      setImageError(false);
      setImageLoading(true);
    }
  }, [empresa]);

  if (!empresa) return null;

  const handleImageError = () => {
    console.warn('Imagen no disponible:', empresa.logoUrl);
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto overflow-x-visible">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            <span>Detalles de la Empresa</span>
           
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="flex flex-col items-center mb-4">
            {empresa.logoUrl ? (
              <div className="relative mb-4">
                {imageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                )}
                {imageError ? (
                  <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-gray-200">
                    <Building2 className="h-12 w-12 text-gray-400" />
                  </div>
                ) : (
                  <img 
                    src={empresa.logoUrl} 
                    alt={`Logo de ${empresa.razonSocial}`} 
                    className="max-h-40 max-w-full object-contain"
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                    style={{ display: imageLoading ? 'none' : 'block' }}
                  />
                )}
              </div>
            ) : (
              <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-gray-200 mb-4">
                <Building2 className="h-12 w-12 text-gray-400" />
              </div>
            )}
            <h3 className="text-xl font-semibold">{empresa.razonSocial}</h3>
            <p className="text-sm text-gray-500">RUC: {empresa.ruc}</p>
            {imageError && (
              <p className="text-xs text-amber-600 mt-1">Logo no disponible</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <div className="shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Razón Social</p>
                  <p className="text-sm text-gray-600 mt-1">{empresa.razonSocial}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <div className="shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">RUC</p>
                  <p className="text-sm text-gray-600 mt-1">{empresa.ruc}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <div className="shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Dirección</p>
                  <p className="text-sm text-gray-600 mt-1">{empresa.direccion}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <div className="shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Teléfono</p>
                  <p className="text-sm text-gray-600 mt-1">{empresa.telefono}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <div className="shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Correo Electrónico</p>
                  <p className="text-sm text-gray-600 mt-1 break-all">{empresa.correo}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <div className="shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  {empresa.esActiva ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Estado</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                    empresa.esActiva ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {empresa.esActiva ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
