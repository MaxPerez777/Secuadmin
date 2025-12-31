'use client';

import { ReactNode } from 'react';

interface PermissionLayoutProps {
  children: ReactNode;
}

export function PermissionLayout({ children }: PermissionLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* El navbar ya está incluido en las páginas individuales */}
      {/* Contenido principal */}
      <main>
        {children}
      </main>
    </div>
  );
}
