"use client"

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";

type AlertType = 'success' | 'error' | 'warning' | 'info' | 'critical-error';

interface AlertMessage {
  id: string;
  type: AlertType;
  title: string;
  message: string;
}

interface AlertContextType {
  alerts: AlertMessage[];
  showAlert: (type: AlertType, title: string, message: string) => void;
  dismissAlert: (id: string) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<AlertMessage[]>([]);

  const showAlert = (type: AlertType, title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setAlerts((prev) => [...prev, { id, type, title, message }]);
  };

  // Funciones de conveniencia
  const showSuccess = (message: string) => {
    showAlert('success', 'Éxito', message);
  };

  const showError = (message: string) => {
    showAlert('error', 'Error', message);
  };

  const showWarning = (message: string) => {
    showAlert('warning', 'Advertencia', message);
  };

  const showInfo = (message: string) => {
    showAlert('info', 'Información', message);
  };

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  };

  // Agregar estilos para la animación de pulso
  React.useEffect(() => {
    // Crear un elemento de estilo
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.03); }
        100% { transform: scale(1); }
      }
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    // Agregar el elemento de estilo al head del documento
    document.head.appendChild(styleElement);

    // Limpiar el elemento de estilo cuando el componente se desmonte
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, showAlert, dismissAlert, showSuccess, showError, showWarning, showInfo }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (context === undefined) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
}
